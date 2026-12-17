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
  storage.set(StaticVariables.STORAGE_KEY_USER, JSON.stringify(profile));
}

export function getSavedUser(): User | null {
  const saved = storage.getString(StaticVariables.STORAGE_KEY_USER);
  if (!saved) {
    return null;
  }
  const value: unknown = JSON.parse(saved);
  const user = getUser(value);
  if (!user) {
    throw new Error('Invalid saved user.');
  }
  return user;
}

export function clearUser(): void {
  storage.remove(StaticVariables.STORAGE_KEY_USER);
}
