import * as Keychain from 'react-native-keychain';
import { clearToken, getToken, saveToken } from '../src/handler/Token';
import StaticVariables from '../src/preference/StaticVariables';

const options = { service: StaticVariables.KEYCHAIN_SERVICE };

test('associates the secret with the user id in the app-specific credential', async () => {
  await saveToken(1, 'test-token');
  expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
    '1',
    'test-token',
    options,
  );
  await expect(getToken()).resolves.toEqual({ userId: 1, token: 'test-token' });
  expect(Keychain.getGenericPassword).toHaveBeenCalledWith(options);
});

test.each([
  [0, 'token'],
  [-1, 'token'],
  [1.2, 'token'],
  [1, '  '],
] as const)(
  'rejects invalid credential %s before contacting native storage',
  async (id, token) => {
    await expect(saveToken(id, token)).rejects.toThrow();
    expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
  },
);

test('rejects a false write and propagates native errors', async () => {
  jest.mocked(Keychain.setGenericPassword).mockResolvedValueOnce(false);
  await expect(saveToken(1, 'token')).rejects.toThrow(
    'Could not save the login token.',
  );
  jest
    .mocked(Keychain.getGenericPassword)
    .mockRejectedValueOnce(new Error('native'));
  await expect(getToken()).rejects.toThrow('native');
});

test('missing credentials are null and clear is idempotent', async () => {
  await expect(getToken()).resolves.toBeNull();
  jest.mocked(Keychain.resetGenericPassword).mockResolvedValueOnce(false);
  await expect(clearToken()).resolves.toBeUndefined();
  expect(Keychain.resetGenericPassword).toHaveBeenCalledWith(options);
});

test('clear failure does not pretend an existing credential is gone', async () => {
  await saveToken(1, 'token');
  jest.mocked(Keychain.resetGenericPassword).mockResolvedValueOnce(false);
  await expect(clearToken()).rejects.toThrow(
    'Could not clear the login token.',
  );
});

test('refuses a malformed credential rather than restoring another identity', async () => {
  await saveToken(1, 'token');
  const saved = await Keychain.getGenericPassword(options);
  if (!saved) {
    throw new Error('Missing test credential');
  }
  jest
    .mocked(Keychain.getGenericPassword)
    .mockResolvedValueOnce({ ...saved, username: '01' });
  await expect(getToken()).rejects.toThrow('Invalid saved login credential.');
});
