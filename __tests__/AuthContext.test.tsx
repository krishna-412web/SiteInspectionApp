import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as Keychain from 'react-native-keychain';
import { AuthProvider, useAuth } from '../src/services/Context/AuthContext';
import { getSavedUser, saveUser, storage } from '../src/handler/Storage';
import { getToken, saveToken } from '../src/handler/Token';
import StaticVariables from '../src/preference/StaticVariables';
import { deferred, otherUser, user } from '../testUtils/auth';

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
    storage.set('inspections.1', 'keep-first');
    storage.set('inspections.2', 'keep-second');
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
    expect(storage.getString('inspections.1')).toBe('keep-first');
    expect(storage.getString('inspections.2')).toBe('keep-second');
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
  storage.set(
    'inspections.1',
    JSON.stringify([{ photos: ['/documents/first.jpg'] }]),
  );
  storage.set(
    'inspections.2',
    JSON.stringify([{ photos: ['/documents/second.jpg'] }]),
  );
  const first = storage.getString('inspections.1');
  const second = storage.getString('inspections.2');
  await ReactTestRenderer.act(async () => auth.signIn(user, 'first-token'));
  await ReactTestRenderer.act(async () => auth.signOut());
  expect(auth.user).toBeNull();
  expect(storage.getString(StaticVariables.STORAGE_KEY_USER)).toBeUndefined();
  await expect(getToken()).resolves.toBeNull();
  await ReactTestRenderer.act(async () =>
    auth.signIn(otherUser, 'second-token'),
  );
  expect(auth.user).toEqual(otherUser);
  expect(storage.getString('inspections.1')).toBe(first);
  expect(storage.getString('inspections.2')).toBe(second);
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

test('restores the published development session while migrating its old profile key', async () => {
  await Keychain.setGenericPassword('1', 'legacy-token', {
    service: StaticVariables.KEYCHAIN_SERVICE,
  });
  storage.set(StaticVariables.STORAGE_KEY_USER, '1');
  storage.set('user.1', JSON.stringify(user));
  await mount();
  expect(auth.user).toEqual(user);
  expect(
    JSON.parse(storage.getString(StaticVariables.STORAGE_KEY_USER)!),
  ).toEqual(user);
  expect(storage.getString('user.1')).toBeUndefined();
});
