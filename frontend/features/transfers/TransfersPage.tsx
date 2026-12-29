'use client';

import { useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DefinitionList } from '@/components/ui/DefinitionList';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useAccounts } from '@/hooks/useAccounts';
import { useBeneficiaries } from '@/hooks/useBeneficiaries';
import { formatDateTime, formatMoney } from '@/lib/format';
import type { Transaction } from '@/types/transaction';
import { TransferForm } from './TransferForm';
import styles from './TransfersPage.module.scss';

interface TransfersPageProps {
  intro: PageIntro;
  sourceAccountId?: string;
  beneficiaryId?: string;
}

export function TransfersPage({ intro, sourceAccountId, beneficiaryId }: TransfersPageProps) {
  const accounts = useAccounts();
  const beneficiaries = useBeneficiaries();
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  return (
    <>
      <PageHeader
        intro={intro}
        actions={
          <ButtonLink href="/beneficiaries" variant="secondary">
            Manage beneficiaries
          </ButtonLink>
        }
      />
      <div className={styles.layout}>
        <Card title="New transfer">
          <QueryState query={accounts}>
            {(accountRows) => {
              const active = accountRows.filter(({ status }) => status === 'ACTIVE');
              return active.length === 0 ? (
                <EmptyState title="No active account">
                  <ButtonLink href="/accounts" size="sm">
                    Go to accounts
                  </ButtonLink>
                </EmptyState>
              ) : (
                <QueryState query={beneficiaries}>
                  {(beneficiaryRows) => (
                    <TransferForm
                      accounts={active}
                      beneficiaries={beneficiaryRows}
                      sourceAccountId={sourceAccountId}
                      beneficiaryId={beneficiaryId}
                      onCompleted={setReceipt}
                    />
                  )}
                </QueryState>
              );
            }}
          </QueryState>
        </Card>
        <Card title="Receipt">{receipt ? <Receipt transaction={receipt} /> : <EmptyState title="No transfer yet"><p>Details appear here once a transfer completes.</p></EmptyState>}</Card>
      </div>
    </>
  );
}

function Receipt({ transaction }: { transaction: Transaction }) {
  const { reference, amount, currency, source, destination, description, createdAt } = transaction;
  return (
    <div role="status">
      <DefinitionList
        items={[
          { term: 'Reference', value: reference },
          { term: 'Amount', value: formatMoney(amount, currency) },
          { term: 'From', value: source?.accountNumber },
          { term: 'To', value: `${destination?.name} ${destination?.accountNumber}` },
          { term: 'Completed', value: formatDateTime(createdAt) },
          ...(description ? [{ term: 'Note', value: description }] : []),
        ]}
      />
    </div>
  );
}
