import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { Session } from '@/types/user';
import { toApiError } from './api-error';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Set on authentication requests, whose 401 responses must not trigger a session refresh. */
    skipRefresh?: boolean;
  }
}

const CLIENT_HEADER = { 'X-Haleon-Client': 'web' };

let accessToken: string | null = null;
let pendingRefresh: Promise<Session> | null = null;
let handleSessionLost: () => void = () => undefined;

export const http = axios.create({ baseURL: '/api' });

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function onSessionLost(handler: () => void): void {
  handleSessionLost = handler;
}

/** The access token lives in memory only; the refresh cookie is not readable from JavaScript. */
export function refreshSession(): Promise<Session> {
  pendingRefresh ??= http
    .post<Session>('/auth/refresh', null, { headers: CLIENT_HEADER, skipRefresh: true })
    .then(({ data }) => {
      setAccessToken(data.token);
      return data;
    })
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

export async function endSession(): Promise<void> {
  await http.post('/auth/logout', null, { headers: CLIENT_HEADER, skipRefresh: true });
  setAccessToken(null);
}

http.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  const request = axios.isAxiosError(error) ? (error.config as InternalAxiosRequestConfig | undefined) : undefined;
  const apiError = toApiError(error);
  if (apiError.status !== 401 || !request || request.skipRefresh) {
    throw apiError;
  }
  try {
    await refreshSession();
  } catch (refreshError) {
    const reason = toApiError(refreshError);
    if (reason.status === 401) {
      setAccessToken(null);
      handleSessionLost();
    }
    throw reason;
  }
  return http.request({ ...request, skipRefresh: true });
});
