import * as Keychain from 'react-native-keychain';
import StaticVariables from '../../preference/StaticVariables';

const options = { service: StaticVariables.KEYCHAIN_SERVICE };

export async function saveToken(token: string): Promise<void> {
  if (!token.trim()) {
    throw new Error('Invalid login credential.');
  }
  const saved = await Keychain.setGenericPassword(
    StaticVariables.KEYCHAIN_ACCOUNT,
    token,
    options,
  );
  if (!saved) {
    throw new Error('Could not save the login token.');
  }
}

export async function getToken(): Promise<string | null> {
  const saved = await Keychain.getGenericPassword(options);
  if (!saved) {
    return null;
  }
  if (!saved.password.trim()) {
    throw new Error('Invalid saved login credential.');
  }
  return saved.password;
}

export async function clearToken(): Promise<void> {
  const cleared = await Keychain.resetGenericPassword(options);
  if (!cleared && (await getToken())) {
    throw new Error('Could not clear the login token.');
  }
}
