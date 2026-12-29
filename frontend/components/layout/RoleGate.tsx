'use client';

import type { ReactNode } from 'react';
import { useCurrentUser } from '@/components/providers/SessionProvider';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/States';
import { hasAnyRole, homePath } from '@/lib/roles';
import type { RoleName } from '@/types/api';

export function RoleGate({ roles, children }: { roles: RoleName[]; children: ReactNode }) {
  const user = useCurrentUser();
  if (hasAnyRole(user, roles)) {
    return children;
  }
  return (
    <Card>
      <EmptyState title="You do not have access to this page">
        <ButtonLink href={homePath(user)} size="sm">
          Go to your home page
        </ButtonLink>
      </EmptyState>
    </Card>
  );
}
