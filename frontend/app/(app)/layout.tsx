import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SessionGate } from '@/components/layout/SessionGate';
import { getContent } from '@/data';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const navigation = await getContent('navigation');
  return (
    <SessionGate>
      <AppShell navigation={navigation}>{children}</AppShell>
    </SessionGate>
  );
}
