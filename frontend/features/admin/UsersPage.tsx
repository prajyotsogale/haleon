'use client';

import { useState } from 'react';
import { useCurrentUser } from '@/components/providers/SessionProvider';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { FilterBar } from '@/components/ui/FilterBar';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchField } from '@/components/ui/SearchField';
import { EmptyState, QueryState } from '@/components/ui/States';
import { roleLabels, type PageIntro } from '@/data';
import { useUsers } from '@/hooks/useAdmin';
import { useFilter } from '@/hooks/useFilter';
import { formatDate } from '@/lib/format';
import { isAdmin } from '@/lib/roles';
import type { User, UserFilter } from '@/types/user';
import styles from './Admin.module.scss';
import { CreateUserDialog } from './CreateUserDialog';
import { RolesDialog, UserStatusDialog } from './UserAccessDialogs';

const statusOptions = { true: 'Enabled', false: 'Disabled' };

type Action = { type: 'create' } | { type: 'roles' | 'status'; user: User } | null;

export function UsersPage({ intro, search }: { intro: PageIntro; search?: string }) {
  const currentUser = useCurrentUser();
  const canAdminister = isAdmin(currentUser);
  const { filter, update, setPage } = useFilter<UserFilter>({ search });
  const users = useUsers(filter);
  const [action, setAction] = useState<Action>(null);
  const close = () => setAction(null);

  const columns: Column<User>[] = [
    {
      header: 'Name',
      render: ({ name, email }) => (
        <span className={styles.stacked}>
          {name}
          <small>{email}</small>
        </span>
      ),
    },
    { header: 'Customer number', render: ({ cifNumber }) => cifNumber },
    { header: 'Roles', render: ({ roles }) => roles.map((role) => roleLabels[role]).join(', ') },
    { header: 'Joined', render: ({ createdAt }) => formatDate(createdAt) },
    {
      header: 'Access',
      render: ({ enabled }) => <Badge tone={enabled ? 'positive' : 'negative'}>{enabled ? 'Enabled' : 'Disabled'}</Badge>,
    },
    {
      header: 'Actions',
      hideHeader: true,
      align: 'end',
      render: (user) => (
        <span className={styles.actions}>
          {user.roles.includes('ROLE_CUSTOMER') && (
            <ButtonLink variant="secondary" size="sm" href={`/admin/accounts?search=${encodeURIComponent(user.email)}`}>
              Accounts
            </ButtonLink>
          )}
          {canAdminister && user.id !== currentUser.id && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setAction({ type: 'roles', user })}>
                Roles
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setAction({ type: 'status', user })}>
                {user.enabled ? 'Disable' : 'Enable'}
              </Button>
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        intro={intro}
        actions={canAdminister && <Button onClick={() => setAction({ type: 'create' })}>Add user</Button>}
      />
      <Card>
        <FilterBar>
          <SearchField
            label="Search"
            placeholder="Name, email or customer number"
            initialValue={search}
            onSearch={(text) => update({ search: text })}
          />
          <FilterSelect label="Role" allLabel="All roles" options={roleLabels} value={filter.role} onChange={(role) => update({ role })} />
          <FilterSelect
            label="Access"
            allLabel="Any"
            options={statusOptions}
            value={filter.enabled === undefined ? undefined : filter.enabled ? 'true' : 'false'}
            onChange={(value) => update({ enabled: value === undefined ? undefined : value === 'true' })}
          />
        </FilterBar>
        <QueryState query={users} skeletonRows={8}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title="No users found" />
            ) : (
              <>
                <DataTable caption="Users" columns={columns} rows={page.content} rowKey={({ id }) => id} />
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
      {action?.type === 'create' && <CreateUserDialog onClose={close} />}
      {action?.type === 'roles' && <RolesDialog user={action.user} onClose={close} />}
      {action?.type === 'status' && <UserStatusDialog user={action.user} onClose={close} />}
    </>
  );
}
