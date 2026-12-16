import * as Keychain from 'react-native-keychain';
import StaticVariables from '../../preference/StaticVariables';

const options = { service: StaticVariables.KEYCHAIN_SERVICE };

export async function saveToken(userId: number, token: string): Promise<void> {
  if (!Number.isSafeInteger(userId) || userId <= 0 || !token.trim()) {
    throw new Error('Invalid login credential.');
  }
  const saved = await Keychain.setGenericPassword(
    String(userId),
    token,
    options,
  );
  if (!saved) {
    throw new Error('Could not save the login token.');
  }
}

export async function getToken(): Promise<{
  userId: number;
  token: string;
} | null> {
  const saved = await Keychain.getGenericPassword(options);
  if (!saved) {
    return null;
  }
  const userId = Number(saved.username);
  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0 ||
    String(userId) !== saved.username ||
    !saved.password.trim()
  ) {
    throw new Error('Invalid saved login credential.');
  }
  return { userId, token: saved.password };
}

export async function clearToken(): Promise<void> {
  const cleared = await Keychain.resetGenericPassword(options);
  if (!cleared && (await getToken())) {
    throw new Error('Could not clear the login token.');
  }
}
