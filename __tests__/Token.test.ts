import * as Keychain from 'react-native-keychain';
import { clearToken, getToken, saveToken } from '../src/handler/Token';
import StaticVariables from '../src/preference/StaticVariables';

const options = { service: StaticVariables.KEYCHAIN_SERVICE };

test('uses one app-scoped session account and returns only the token', async () => {
  await saveToken('test-token');
  expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
    StaticVariables.KEYCHAIN_ACCOUNT,
    'test-token',
    options,
  );
  await expect(getToken()).resolves.toBe('test-token');
  expect(Keychain.getGenericPassword).toHaveBeenCalledWith(options);
});

test('rejects an empty token before contacting native storage', async () => {
  await expect(saveToken('  ')).rejects.toThrow('Invalid login credential.');
  expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
});

test('rejects a false write and propagates native errors', async () => {
  jest.mocked(Keychain.setGenericPassword).mockResolvedValueOnce(false);
  await expect(saveToken('token')).rejects.toThrow(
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
  await saveToken('token');
  jest.mocked(Keychain.resetGenericPassword).mockResolvedValueOnce(false);
  await expect(clearToken()).rejects.toThrow(
    'Could not clear the login token.',
  );
});

test('keeps previously saved development credentials readable under the same service', async () => {
  await Keychain.setGenericPassword('1', 'legacy-token', options);
  await expect(getToken()).resolves.toBe('legacy-token');
});

test('rejects an empty saved credential', async () => {
  await saveToken('token');
  const saved = await Keychain.getGenericPassword(options);
  if (!saved) {
    throw new Error('Missing test credential');
  }
  jest
    .mocked(Keychain.getGenericPassword)
    .mockResolvedValueOnce({ ...saved, password: ' ' });
  await expect(getToken()).rejects.toThrow('Invalid saved login credential.');
});
