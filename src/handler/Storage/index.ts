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
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    const key = `${StaticVariables.LEGACY_USER_PROFILE_PREFIX}.${value}`;
    const legacy = storage.getString(key);
    if (!legacy) {
      return null;
    }
    const user = getUser(JSON.parse(legacy));
    if (!user || user.id !== value) {
      throw new Error('Invalid saved user.');
    }
    saveUser(user);
    storage.remove(key);
    return user;
  }
  const user = getUser(value);
  if (!user) {
    throw new Error('Invalid saved user.');
  }
  return user;
}

export function clearUser(): void {
  const saved = storage.getString(StaticVariables.STORAGE_KEY_USER);
  storage.remove(StaticVariables.STORAGE_KEY_USER);
  const legacyId = Number(saved);
  if (
    Number.isSafeInteger(legacyId) &&
    legacyId > 0 &&
    String(legacyId) === saved
  ) {
    storage.remove(`${StaticVariables.LEGACY_USER_PROFILE_PREFIX}.${legacyId}`);
  }
}
