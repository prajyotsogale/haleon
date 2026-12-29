import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSession } from '@/components/providers/SessionProvider';
import { homePath } from '@/lib/roles';
import { safeNextPath } from './authForms';

export function useSignedInRedirect(next?: string) {
  const { session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session.user) {
      const requested = safeNextPath(next);
      router.replace(requested && requested !== '/dashboard' ? requested : homePath(session.user));
    }
  }, [session.user, next, router]);
}
