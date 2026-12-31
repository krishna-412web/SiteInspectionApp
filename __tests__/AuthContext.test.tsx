import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as Keychain from 'react-native-keychain';
import { AuthProvider, useAuth } from '../src/services/Context/AuthContext';
import { getSavedUser, saveUser, storage } from '../src/handler/Storage';
import { getToken, saveToken } from '../src/handler/Token';
import StaticVariables from '../src/preference/StaticVariables';
import { deferred, otherUser, user } from '../testUtils/auth';
import { draft, submitted } from '../testUtils/inspections';
import { readInspections } from '../src/handler/Inspection';

let auth: ReturnType<typeof useAuth>;
let app: ReactTestRenderer.ReactTestRenderer | undefined;
function Probe() {
  auth = useAuth();
  return <Text>{auth.user?.username ?? 'logged out'}</Text>;
}
async function mount() {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
  });
}
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
});

test('publishes the user only after secure token and common MMKV profile are saved', async () => {
  await mount();
  const saved = deferred<false>();
  jest.mocked(Keychain.setGenericPassword).mockReturnValueOnce(saved.promise);
  let operation!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    operation = auth.signIn(user, 'token');
  });
  expect(auth.user).toBeNull();
  expect(getSavedUser()).toBeNull();
  await ReactTestRenderer.act(async () => {
    saved.resolve(false);
    await expect(operation).rejects.toThrow();
  });
  expect(auth.user).toBeNull();
  await ReactTestRenderer.act(async () => auth.signIn(user, 'token'));
  expect(auth.user).toEqual(user);
  expect(getSavedUser()).toEqual(user);
  await expect(getToken()).resolves.toBe('token');
});

test('restores a matching pair without a network call', async () => {
  saveUser(user);
  await saveToken('token');
  await mount();
  expect(auth.isRestoring).toBe(false);
  expect(auth.user).toEqual(user);
  expect(auth.restoreError).toBeNull();
});

test.each(['token only', 'user only'])(
  'does not authenticate %s and clears only incomplete session data',
  async mode => {
    const saved = JSON.stringify([
      draft,
      { ...submitted, userId: otherUser.id },
    ]);
    storage.set(StaticVariables.STORAGE_KEY_INSPECTIONS, saved);
    if (mode !== 'user only') {
      await saveToken('token');
    }
    if (mode !== 'token only') {
      saveUser(user);
    }
    await mount();
    expect(auth.user).toBeNull();
    expect(auth.isRestoring).toBe(false);
    expect(getSavedUser()).toBeNull();
    expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
      saved,
    );
  },
);

test('native restore error is friendly and never marks a session authenticated', async () => {
  jest
    .mocked(Keychain.getGenericPassword)
    .mockRejectedValueOnce(new Error('native read'));
  await mount();
  expect(auth.user).toBeNull();
  expect(auth.isRestoring).toBe(false);
  expect(auth.restoreError).toBe(
    "Couldn't restore your login. Please log in again.",
  );
});

test('corrupt saved profile is not authenticated or overwritten during restoration', async () => {
  await saveToken('token');
  storage.set(StaticVariables.STORAGE_KEY_USER, '{invalid');
  await mount();
  expect(auth.user).toBeNull();
  expect(auth.restoreError).not.toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_USER)).toBe('{invalid');
});

test('MMKV profile failure rolls back the token and never authenticates', async () => {
  await mount();
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('write failed');
  });
  await ReactTestRenderer.act(async () => {
    await expect(auth.signIn(user, 'token')).rejects.toThrow('write failed');
  });
  expect(auth.user).toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_USER)).toBeUndefined();
  expect(getSavedUser()).toBeNull();
  await expect(getToken()).resolves.toBeNull();
});

test('logout removes the token/common profile but leaves every inspection/photo path intact for either user', async () => {
  await mount();
  const first = {
    ...draft,
    photos: ['/documents/inspection-photos/1/first.jpg'],
  };
  const other = {
    ...submitted,
    userId: otherUser.id,
    photos: ['/documents/inspection-photos/2/second.jpg'],
  };
  const saved = JSON.stringify([first, other]);
  storage.set(StaticVariables.STORAGE_KEY_INSPECTIONS, saved);
  await ReactTestRenderer.act(async () => auth.signIn(user, 'first-token'));
  await ReactTestRenderer.act(async () => auth.signOut());
  expect(auth.user).toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_USER)).toBeUndefined();
  await expect(getToken()).resolves.toBeNull();
  await ReactTestRenderer.act(async () =>
    auth.signIn(otherUser, 'second-token'),
  );
  expect(auth.user).toEqual(otherUser);
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  expect(readInspections(auth.user!.id)).toEqual([other]);
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('native logout failure is surfaced rather than reporting a successful sign-out', async () => {
  await mount();
  await ReactTestRenderer.act(async () => auth.signIn(user, 'token'));
  jest
    .mocked(Keychain.resetGenericPassword)
    .mockRejectedValueOnce(new Error('native reset'));
  await ReactTestRenderer.act(async () => {
    await expect(auth.signOut()).rejects.toThrow('native reset');
  });
  expect(auth.user).toEqual(user);
  expect(getSavedUser()).toEqual(user);
});

test('restoring each saved session filters the same retained inspection array by its user ID', async () => {
  const other = { ...submitted, userId: otherUser.id };
  const saved = JSON.stringify([draft, other]);
  storage.set(StaticVariables.STORAGE_KEY_INSPECTIONS, saved);
  saveUser(user);
  await saveToken('first-token');
  await mount();
  expect(readInspections(auth.user!.id)).toEqual([draft]);
  await ReactTestRenderer.act(async () => auth.signOut());
  await ReactTestRenderer.act(async () =>
    auth.signIn(otherUser, 'second-token'),
  );
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await mount();
  expect(auth.user).toEqual(otherUser);
  expect(readInspections(auth.user!.id)).toEqual([other]);
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
});

test('profile removal failure does not publish logout; retry clears only the session and keeps inspections', async () => {
  await mount();
  const saved = JSON.stringify([draft, { ...submitted, userId: otherUser.id }]);
  storage.set(StaticVariables.STORAGE_KEY_INSPECTIONS, saved);
  await ReactTestRenderer.act(async () => auth.signIn(user, 'token'));
  jest.mocked(storage.remove).mockImplementationOnce(() => {
    throw new Error('profile remove');
  });
  await ReactTestRenderer.act(async () => {
    await expect(auth.signOut()).rejects.toThrow('profile remove');
  });
  expect(auth.user).toEqual(user);
  expect(getSavedUser()).toEqual(user);
  await expect(getToken()).resolves.toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  await ReactTestRenderer.act(async () => auth.signOut());
  expect(auth.user).toBeNull();
  expect(getSavedUser()).toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('logout invalidates the upload session immediately, and failure recovery gets a fresh identity', async () => {
  await mount();
  await ReactTestRenderer.act(async () => auth.signIn(user, 'token'));
  const first = auth.getActiveSession();
  expect(first?.userId).toBe(user.id);
  const gate = deferred<boolean>();
  jest.mocked(Keychain.resetGenericPassword).mockReturnValueOnce(gate.promise);
  let operation!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    operation = auth.signOut();
  });
  expect(auth.user).toEqual(user);
  expect(auth.getActiveSession()).toBeNull();
  await ReactTestRenderer.act(async () => {
    gate.reject(new Error('native unavailable'));
    await expect(operation).rejects.toThrow();
  });
  expect(auth.getActiveSession()?.userId).toBe(user.id);
  expect(auth.getActiveSession()).not.toBe(first);
  await ReactTestRenderer.act(async () => auth.signOut());
  expect(auth.getActiveSession()).toBeNull();
});

test('a late logout rejection after unmount cannot revive the session reference', async () => {
  await mount();
  await ReactTestRenderer.act(async () => auth.signIn(user, 'token'));
  const getter = auth.getActiveSession;
  const gate = deferred<boolean>();
  jest.mocked(Keychain.resetGenericPassword).mockReturnValueOnce(gate.promise);
  let operation!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    operation = auth.signOut();
  });
  await ReactTestRenderer.act(async () => {
    app!.unmount();
    app = undefined;
  });
  gate.reject(new Error('late rejection'));
  await expect(operation).rejects.toThrow();
  expect(getter()).toBeNull();
});
