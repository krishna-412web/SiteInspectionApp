import {
  clearUser,
  getSavedUser,
  saveUser,
  storage,
} from '../src/handler/Storage';
import StaticVariables from '../src/preference/StaticVariables';
import { user } from '../testUtils/auth';
import { draft, submitted } from '../testUtils/inspections';

const key = StaticVariables.STORAGE_KEY_USER;

test('stores only six profile fields directly in the one common session key', () => {
  const response = {
    ...user,
    accessToken: 'must-not-save',
    refreshToken: 'must-not-save',
    password: 'must-not-save',
  };
  saveUser(response);
  expect(JSON.parse(storage.getString(key)!)).toEqual(user);
  expect(getSavedUser()).toEqual(user);
  expect(jest.mocked(storage.set).mock.calls.map(call => call[0])).toEqual([
    key,
  ]);
  expect(storage.getString(key)).not.toContain('must-not-save');
});

test('logout removes the common profile while preserving the shared inspection array', () => {
  const saved = JSON.stringify([draft, { ...submitted, userId: 2 }]);
  storage.set(StaticVariables.STORAGE_KEY_INSPECTIONS, saved);
  saveUser(user);
  clearUser();
  expect(getSavedUser()).toBeNull();
  expect(storage.getString(key)).toBeUndefined();
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  expect(storage.clearAll).not.toHaveBeenCalled();
  expect(storage.remove).toHaveBeenCalledTimes(1);
  expect(storage.remove).toHaveBeenCalledWith(key);
});

test('missing profile is null and malformed/invalid profiles are rejected', () => {
  expect(getSavedUser()).toBeNull();
  storage.set(key, '{bad-json');
  expect(() => getSavedUser()).toThrow();
  storage.set(key, '1');
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
  storage.set(key, JSON.stringify({ ...user, id: '1' }));
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
});

test('restoration exposes only the six profile fields', () => {
  storage.set(key, JSON.stringify({ ...user, accessToken: 'foreign-field' }));
  expect(getSavedUser()).toEqual(user);
});
