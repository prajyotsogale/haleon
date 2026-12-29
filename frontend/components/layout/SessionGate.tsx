'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useSession } from '@/components/providers/SessionProvider';
import { Button } from '@/components/ui/Button';
import { StandaloneMessage } from './StandaloneMessage';

export function SessionGate({ children }: { children: ReactNode }) {
  const { session, retry } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const anonymous = session.status === 'anonymous';

  useEffect(() => {
    if (anonymous) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [anonymous, pathname, router]);

  if (session.status === 'authenticated') {
    return children;
  }
  if (session.status === 'unavailable') {
    return (
      <StandaloneMessage title="Haleon is unavailable" description="We could not reach the service.">
        <Button onClick={() => void retry()}>Try again</Button>
      </StandaloneMessage>
    );
  }
  return <StandaloneMessage title="One moment" description="Restoring your session." />;
}
