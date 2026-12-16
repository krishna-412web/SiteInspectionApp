import { createMMKV } from 'react-native-mmkv';
import StaticVariables from '../../preference/StaticVariables';
import { getUser } from '../../types/User';
import type { User } from '../../types/User';

export const storage = createMMKV();

export function saveUser(user: User): void {
  const profile = getUser(user);
  if (!profile) {
    throw new Error('Invalid user profile.');
  }
  storage.set(
    `${StaticVariables.STORAGE_KEY_USER_PROFILE}.${user.id}`,
    JSON.stringify(profile),
  );
  storage.set(StaticVariables.STORAGE_KEY_USER, String(user.id));
}

export function getSavedUser(): User | null {
  const id = storage.getString(StaticVariables.STORAGE_KEY_USER);
  if (!id) {
    return null;
  }
  const saved = storage.getString(
    `${StaticVariables.STORAGE_KEY_USER_PROFILE}.${id}`,
  );
  if (!saved) {
    return null;
  }
  const user = getUser(JSON.parse(saved));
  if (!user || String(user.id) !== id) {
    throw new Error('Invalid saved user.');
  }
  return user;
}

export function clearUser(userId?: number): void {
  const id = storage.getString(StaticVariables.STORAGE_KEY_USER);
  storage.remove(StaticVariables.STORAGE_KEY_USER);
  const profileId = userId === undefined ? id : String(userId);
  if (profileId) {
    storage.remove(`${StaticVariables.STORAGE_KEY_USER_PROFILE}.${profileId}`);
  }
}
