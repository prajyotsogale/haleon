'use client';

import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toApiError } from '@/services/api-error';
import { authService } from '@/services/auth';
import { endSession, onSessionLost, refreshSession } from '@/services/http';
import type { Credentials, Registration, User } from '@/types/user';

export type SessionState =
  | { status: 'loading' | 'anonymous' | 'unavailable'; user: null }
  | { status: 'authenticated'; user: User };

interface SessionApi {
  session: SessionState;
  signIn: (credentials: Credentials) => Promise<void>;
  register: (registration: Registration) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (user: User) => void;
  forget: () => void;
  retry: () => Promise<void>;
}

const SessionContext = createContext<SessionApi | null>(null);

async function restoreSession(): Promise<SessionState> {
  try {
    const { user } = await refreshSession();
    return { status: 'authenticated', user };
  } catch (error) {
    return { status: toApiError(error).status === 401 ? 'anonymous' : 'unavailable', user: null };
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<SessionState>({ status: 'loading', user: null });

  const updateUser = useCallback((user: User) => setSession({ status: 'authenticated', user }), []);
  const forget = useCallback(() => {
    queryClient.clear();
    setSession({ status: 'anonymous', user: null });
  }, [queryClient]);

  useEffect(() => {
    let active = true;
    onSessionLost(forget);
    void restoreSession().then((state) => {
      if (active) {
        setSession(state);
      }
    });
    return () => {
      active = false;
    };
  }, [forget]);

  const api = useMemo<SessionApi>(
    () => ({
      session,
      updateUser,
      forget,
      signIn: async (credentials) => updateUser((await authService.signIn(credentials)).user),
      register: async (registration) => updateUser((await authService.register(registration)).user),
      signOut: async () => {
        await endSession();
        forget();
      },
      retry: async () => {
        setSession({ status: 'loading', user: null });
        setSession(await restoreSession());
      },
    }),
    [session, updateUser, forget],
  );

  return <SessionContext value={api}>{children}</SessionContext>;
}

export function useSession(): SessionApi {
  const api = use(SessionContext);
  if (!api) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return api;
}

export function useCurrentUser(): User {
  const { session } = useSession();
  if (!session.user) {
    throw new Error('useCurrentUser must be used inside a protected page');
  }
  return session.user;
}
