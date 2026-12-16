import {
  clearUser,
  getSavedUser,
  saveUser,
  storage,
} from '../src/handler/Storage';
import StaticVariables from '../src/preference/StaticVariables';
import { otherUser, user } from '../testUtils/auth';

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
  expect(storage.getString('user.1')).toBeUndefined();
});

test('logout removes the common profile while preserving each user inspection list', () => {
  storage.set('inspections.1', 'saved-first');
  storage.set('inspections.2', 'saved-second');
  saveUser(user);
  clearUser();
  expect(getSavedUser()).toBeNull();
  expect(storage.getString(key)).toBeUndefined();
  expect(storage.getString('inspections.1')).toBe('saved-first');
  expect(storage.getString('inspections.2')).toBe('saved-second');
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('missing profile is null and malformed/invalid profiles are rejected', () => {
  expect(getSavedUser()).toBeNull();
  storage.set(key, '{bad-json');
  expect(() => getSavedUser()).toThrow();
  storage.set(key, JSON.stringify({ ...user, id: '1' }));
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
});

test('migrates the previous development pointer/profile into the common key without touching other users', () => {
  storage.set(key, '1');
  storage.set('user.1', JSON.stringify(user));
  storage.set('user.2', JSON.stringify(otherUser));
  storage.set('inspections.1', 'saved-first');
  expect(getSavedUser()).toEqual(user);
  expect(JSON.parse(storage.getString(key)!)).toEqual(user);
  expect(storage.getString('user.1')).toBeUndefined();
  expect(storage.getString('user.2')).toBe(JSON.stringify(otherUser));
  expect(storage.getString('inspections.1')).toBe('saved-first');
});

test('legacy pointer requires its matching profile before migration', () => {
  storage.set(key, '1');
  expect(getSavedUser()).toBeNull();
  storage.set('user.1', JSON.stringify(otherUser));
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
  expect(storage.getString(key)).toBe('1');
});

test('logout also cleans the active legacy development profile without deleting inspections', () => {
  storage.set(key, '1');
  storage.set('user.1', JSON.stringify(user));
  storage.set('inspections.1', 'saved-first');
  clearUser();
  expect(storage.getString(key)).toBeUndefined();
  expect(storage.getString('user.1')).toBeUndefined();
  expect(storage.getString('inspections.1')).toBe('saved-first');
});

test('restoration exposes only the six profile fields', () => {
  storage.set(key, JSON.stringify({ ...user, accessToken: 'foreign-field' }));
  expect(getSavedUser()).toEqual(user);
});
