import type { ReactNode } from 'react';
import { RoleGate } from '@/components/layout/RoleGate';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RoleGate roles={['ROLE_EMPLOYEE', 'ROLE_ADMIN']}>{children}</RoleGate>;
}
