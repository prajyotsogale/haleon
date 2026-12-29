import type { Credentials, Registration, Session } from '@/types/user';
import { http, setAccessToken } from './http';

async function startSession(path: string, body: Credentials | Registration): Promise<Session> {
  const { data } = await http.post<Session>(path, body, { skipRefresh: true });
  setAccessToken(data.token);
  return data;
}

export const authService = {
  signIn: (credentials: Credentials) => startSession('/auth/login', credentials),
  register: (registration: Registration) => startSession('/auth/register', registration),
};
