'use client';

import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DefinitionList } from '@/components/ui/DefinitionList';
import { Dialog, MutationError } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Fields';
import { Form, FormActions } from '@/components/ui/Form';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, QueryState } from '@/components/ui/States';
import { accountTypeLabels } from '@/data';
import { useAccount, useRenameAccount } from '@/hooks/useAccounts';
import { useFilter } from '@/hooks/useFilter';
import { useTransactions } from '@/hooks/useTransactions';
import { formatDate, formatMoney } from '@/lib/format';
import type { Account } from '@/types/account';
import type { TransactionFilter } from '@/types/transaction';
import { TransactionTable } from '../transactions/TransactionTable';
import styles from './AccountDetailPage.module.scss';
import { accountName } from './accountLabel';
import { AccountStatusBadge } from './AccountStatusBadge';

export function AccountDetailPage({ id }: { id: number }) {
  const account = useAccount(id);
  return <QueryState query={account}>{(data) => <AccountDetail account={data} />}</QueryState>;
}

function AccountDetail({ account }: { account: Account }) {
  const [renaming, setRenaming] = useState(false);
  const intro = {
    title: accountName(account),
    description: `${accountTypeLabels[account.accountType]} opened ${formatDate(account.openedAt)}`,
  };
  return (
    <>
      <PageHeader
        intro={intro}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRenaming(true)}>
              Rename
            </Button>
            <ButtonLink variant="secondary" href={`/statements?account=${account.id}`}>
              Statement
            </ButtonLink>
            {account.status === 'ACTIVE' && (
              <ButtonLink href={`/transfers?from=${account.id}`}>Transfer</ButtonLink>
            )}
          </>
        }
      />
      <div className={styles.layout}>
        <Card title="Details">
          <p className={styles.balance}>{formatMoney(account.balance, account.currency)}</p>
          <DefinitionList
            items={[
              { term: 'Account number', value: account.accountNumber },
              { term: 'Account holder', value: account.ownerName },
              { term: 'Currency', value: account.currency },
              { term: 'Status', value: <AccountStatusBadge status={account.status} /> },
            ]}
          />
        </Card>
        <AccountActivity accountId={account.id} />
      </div>
      {renaming && <RenameDialog account={account} onClose={() => setRenaming(false)} />}
    </>
  );
}

function AccountActivity({ accountId }: { accountId: number }) {
  const { filter, setPage } = useFilter<TransactionFilter>({ accountId });
  const transactions = useTransactions(filter);
  return (
    <Card title="Activity">
      <QueryState query={transactions} skeletonRows={6}>
        {(page) =>
          page.content.length === 0 ? (
            <EmptyState title="No activity yet" />
          ) : (
            <>
              <TransactionTable transactions={page.content} layout="account" />
              <Pagination page={page} onChange={setPage} />
            </>
          )
        }
      </QueryState>
    </Card>
  );
}

function RenameDialog({ account, onClose }: { account: Account; onClose: () => void }) {
  const [nickname, setNickname] = useState(account.nickname ?? '');
  const rename = useRenameAccount(account.id);
  const { showSuccess } = useToast();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    rename.mutate(nickname, {
      onSuccess: () => {
        showSuccess('Account renamed');
        onClose();
      },
    });
  }

  return (
    <Dialog title="Rename account" onClose={onClose}>
      <Form onSubmit={handleSubmit}>
        <MutationError error={rename.error} />
        <TextField
          label="Nickname"
          hint="Leave empty to use the account type."
          maxLength={60}
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
        />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" pending={rename.isPending}>
            Save
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
