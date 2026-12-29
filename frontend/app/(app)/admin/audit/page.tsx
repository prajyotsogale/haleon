import type { Metadata } from 'next';
import { RoleGate } from '@/components/layout/RoleGate';
import { getContent } from '@/data';
import { AuditPage } from '@/features/admin/AuditPage';

export const metadata: Metadata = { title: 'Audit log' };

export default async function Page() {
  return (
    <RoleGate roles={['ROLE_ADMIN']}>
      <AuditPage intro={(await getContent('pages')).adminAudit} />
    </RoleGate>
  );
}
