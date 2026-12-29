import type { ReactNode } from 'react';
import { RoleGate } from '@/components/layout/RoleGate';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return <RoleGate roles={['ROLE_CUSTOMER']}>{children}</RoleGate>;
}
