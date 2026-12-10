import { httpClient } from '../../core/http-client';

export interface Session {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await httpClient.post<Session>('/auth/sign-in', { email, password });
  return response.data;
}
