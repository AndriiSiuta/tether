import * as Keychain from 'react-native-keychain';

export async function saveSecret(key: string, value: string): Promise<void> {
  await Keychain.setGenericPassword(key, value, { service: key });
}

export async function readSecret(key: string): Promise<string | undefined> {
  const entry = await Keychain.getGenericPassword({ service: key });
  return entry ? entry.password : undefined;
}
