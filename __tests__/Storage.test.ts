import {
  clearUser,
  getSavedUser,
  saveUser,
  storage,
} from '../src/handler/Storage';
import StaticVariables from '../src/preference/StaticVariables';
import { otherUser, user } from '../testUtils/auth';

const activeKey = StaticVariables.STORAGE_KEY_USER;

test('stores only the six profile fields under the user id and commits the active pointer last', () => {
  const response = {
    ...user,
    accessToken: 'must-not-save',
    refreshToken: 'must-not-save',
    password: 'must-not-save',
  };
  saveUser(response);
  expect(JSON.parse(storage.getString('user.1')!)).toEqual(user);
  expect(storage.getString(activeKey)).toBe('1');
  expect(getSavedUser()).toEqual(user);
  expect(jest.mocked(storage.set).mock.calls.map(call => call[0])).toEqual([
    'user.1',
    activeKey,
  ]);
  expect(storage.getString('user.1')).not.toContain('must-not-save');
});

test('logout removes only the active profile and pointer, preserving per-user inspections and other profiles', () => {
  storage.set('inspections.1', 'saved-first');
  storage.set('inspections.2', 'saved-second');
  storage.set('user.2', JSON.stringify(otherUser));
  saveUser(user);
  clearUser();
  expect(getSavedUser()).toBeNull();
  expect(storage.getString('user.1')).toBeUndefined();
  expect(storage.getString('user.2')).toBe(JSON.stringify(otherUser));
  expect(storage.getString('inspections.1')).toBe('saved-first');
  expect(storage.getString('inspections.2')).toBe('saved-second');
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('missing profile cannot authenticate and malformed/wrong-id profiles are rejected', () => {
  expect(getSavedUser()).toBeNull();
  storage.set(activeKey, '1');
  expect(getSavedUser()).toBeNull();
  storage.set('user.1', '{bad-json');
  expect(() => getSavedUser()).toThrow();
  storage.set('user.1', JSON.stringify(otherUser));
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
  storage.set('user.1', JSON.stringify({ ...user, id: '1' }));
  expect(() => getSavedUser()).toThrow('Invalid saved user.');
});

test('clears a partial incoming profile even when its pointer was never committed', () => {
  storage.set('user.1', JSON.stringify(user));
  clearUser(1);
  expect(storage.getString('user.1')).toBeUndefined();
  expect(getSavedUser()).toBeNull();
});

test('restoration also exposes only the six profile fields', () => {
  storage.set(activeKey, '1');
  storage.set(
    'user.1',
    JSON.stringify({ ...user, accessToken: 'foreign-field' }),
  );
  expect(getSavedUser()).toEqual(user);
});
