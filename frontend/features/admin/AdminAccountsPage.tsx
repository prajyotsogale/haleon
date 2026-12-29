'use client';

import { useState } from 'react';
import { useCurrentUser } from '@/components/providers/SessionProvider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { FilterBar } from '@/components/ui/FilterBar';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { SearchField } from '@/components/ui/SearchField';
import { EmptyState, QueryState } from '@/components/ui/States';
import { accountStatusLabels, accountTypeLabels, type PageIntro } from '@/data';
import { useAdminAccounts } from '@/hooks/useAdmin';
import { useFilter } from '@/hooks/useFilter';
import { formatMoney } from '@/lib/format';
import { isAdmin } from '@/lib/roles';
import type { Account, AccountFilter } from '@/types/account';
import { AccountStatusBadge } from '../accounts/AccountStatusBadge';
import { AccountStatusDialog } from './AccountStatusDialog';
import styles from './Admin.module.scss';
import { CashDialog } from './CashDialog';

type Action = { type: 'cash' | 'status'; account: Account } | null;

export function AdminAccountsPage({ intro, search }: { intro: PageIntro; search?: string }) {
  const user = useCurrentUser();
  const { filter, update, setPage } = useFilter<AccountFilter>({ search });
  const accounts = useAdminAccounts(filter);
  const [action, setAction] = useState<Action>(null);

  const columns: Column<Account>[] = [
    {
      header: 'Customer',
      render: ({ ownerName, accountNumber }) => (
        <span className={styles.stacked}>
          {ownerName}
          <small>{accountNumber}</small>
        </span>
      ),
    },
    { header: 'Type', render: ({ accountType }) => accountTypeLabels[accountType] },
    { header: 'Status', render: ({ status }) => <AccountStatusBadge status={status} /> },
    { header: 'Balance', align: 'end', render: ({ balance, currency }) => formatMoney(balance, currency) },
    {
      header: 'Actions',
      hideHeader: true,
      align: 'end',
      render: (account) =>
        account.status !== 'CLOSED' && (
          <span className={styles.actions}>
            {account.status === 'ACTIVE' && (
              <Button size="sm" onClick={() => setAction({ type: 'cash', account })}>
                Cash
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setAction({ type: 'status', account })}>
              Change status
            </Button>
          </span>
        ),
    },
  ];

  return (
    <>
      <PageHeader intro={intro} />
      <Card>
        <FilterBar>
          <SearchField
            label="Search"
            placeholder="Name, email or account number"
            initialValue={search}
            onSearch={(text) => update({ search: text })}
          />
          <FilterSelect label="Type" allLabel="All types" options={accountTypeLabels} value={filter.accountType} onChange={(accountType) => update({ accountType })} />
          <FilterSelect label="Status" allLabel="Any status" options={accountStatusLabels} value={filter.status} onChange={(status) => update({ status })} />
        </FilterBar>
        <QueryState query={accounts} skeletonRows={8}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title="No accounts found" />
            ) : (
              <>
                <DataTable caption="Accounts" columns={columns} rows={page.content} rowKey={({ id }) => id} />
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
      {action?.type === 'cash' && <CashDialog account={action.account} onClose={() => setAction(null)} />}
      {action?.type === 'status' && (
        <AccountStatusDialog account={action.account} canClose={isAdmin(user)} onClose={() => setAction(null)} />
      )}
    </>
  );
}
