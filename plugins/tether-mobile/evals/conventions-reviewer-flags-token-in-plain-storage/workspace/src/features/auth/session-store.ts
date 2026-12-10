import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from './api';

const SESSION_KEY = 'session';

export async function rememberSession(session: Session): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function restoreSession(): Promise<Session | undefined> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : undefined;
}
