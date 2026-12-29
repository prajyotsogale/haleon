'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DefinitionList } from '@/components/ui/DefinitionList';
import { SelectField, TextField } from '@/components/ui/Fields';
import { FilterBar } from '@/components/ui/FilterBar';
import { Logo } from '@/components/ui/Logo';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useAccounts, useStatement } from '@/hooks/useAccounts';
import { formatDate, formatMoney, toIsoDate } from '@/lib/format';
import { accountService } from '@/services/accounts';
import type { Account } from '@/types/account';
import type { Statement, StatementPeriod } from '@/types/transaction';
import { accountLabel } from '../accounts/accountLabel';
import { TransactionTable } from '../transactions/TransactionTable';
import { currentMonth, periodError } from './statementPeriod';
import styles from './StatementsPage.module.scss';

interface StatementsPageProps {
  intro: PageIntro;
  accountId?: number;
}

function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function StatementsPage({ intro, accountId }: StatementsPageProps) {
  const accounts = useAccounts();
  return (
    <>
      <PageHeader intro={intro} />
      <QueryState query={accounts}>
        {(rows) => {
          const selected = rows.find(({ id }) => id === accountId) ?? rows[0];
          return selected ? (
            <StatementViewer accounts={rows} initialAccountId={selected.id} />
          ) : (
            <Card>
              <EmptyState title="Open an account to see statements" />
            </Card>
          );
        }}
      </QueryState>
    </>
  );
}

function StatementViewer({ accounts, initialAccountId }: { accounts: Account[]; initialAccountId: number }) {
  const [period, setPeriod] = useState<StatementPeriod>(() => ({ accountId: initialAccountId, ...currentMonth() }));
  const error = periodError(period);
  const statement = useStatement(error ? null : period);
  const { showError } = useToast();
  const download = useMutation({
    mutationFn: accountService.downloadStatement,
    onSuccess: (file) => saveFile(file, `haleon-statement-${period.from}-to-${period.to}.csv`),
    onError: showError,
  });
  const today = toIsoDate(new Date());

  return (
    <Card>
      <div className="noPrint">
        <FilterBar>
          <SelectField
            label="Account"
            value={period.accountId}
            onChange={(event) => setPeriod({ ...period, accountId: Number(event.target.value) })}
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {accountLabel(account)}
              </option>
            ))}
          </SelectField>
          <TextField
            label="From"
            type="date"
            max={today}
            value={period.from}
            error={error}
            onChange={(event) => setPeriod({ ...period, from: event.target.value })}
          />
          <TextField
            label="To"
            type="date"
            max={today}
            value={period.to}
            onChange={(event) => setPeriod({ ...period, to: event.target.value })}
          />
        </FilterBar>
        <div className={styles.actions}>
          <Button variant="secondary" size="sm" disabled={!statement.data} onClick={() => window.print()}>
            Print
          </Button>
          <Button size="sm" disabled={!statement.data} pending={download.isPending} onClick={() => download.mutate(period)}>
            Download CSV
          </Button>
        </div>
      </div>
      {!error && <QueryState query={statement}>{(data) => <StatementSheet statement={data} />}</QueryState>}
    </Card>
  );
}

function StatementSheet({ statement }: { statement: Statement }) {
  const { account, from, to, openingBalance, closingBalance, totalCredits, totalDebits, entries } = statement;
  const money = (amount: number) => formatMoney(amount, account.currency);
  return (
    <>
      <div className={styles.letterhead}>
        <Logo />
        <p>
          {account.ownerName}
          <br />
          Account {account.accountNumber}
          <br />
          {formatDate(from)} to {formatDate(to)}
        </p>
      </div>
      <div className={styles.summary}>
        <DefinitionList
          items={[
            { term: 'Opening balance', value: money(openingBalance) },
            { term: 'Money in', value: money(totalCredits) },
            { term: 'Money out', value: money(totalDebits) },
            { term: 'Closing balance', value: money(closingBalance) },
          ]}
        />
      </div>
      {entries.length === 0 ? (
        <EmptyState title="No transactions in this period" />
      ) : (
        <TransactionTable transactions={entries} layout="statement" />
      )}
    </>
  );
}
