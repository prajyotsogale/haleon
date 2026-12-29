'use client';

import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Avatar } from '@/components/ui/Avatar';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useBeneficiaries, useRemoveBeneficiary } from '@/hooks/useBeneficiaries';
import { formatDate } from '@/lib/format';
import type { Beneficiary } from '@/types/banking';
import styles from './BeneficiariesPage.module.scss';
import { BeneficiaryDialog } from './BeneficiaryDialog';

type Action = { type: 'add' } | { type: 'edit' | 'remove'; beneficiary: Beneficiary } | null;

export function BeneficiariesPage({ intro }: { intro: PageIntro }) {
  const beneficiaries = useBeneficiaries();
  const [action, setAction] = useState<Action>(null);
  const close = () => setAction(null);

  const columns: Column<Beneficiary>[] = [
    {
      header: 'Name',
      render: ({ name, nickname }) => (
        <span className={styles.name}>
          <Avatar name={name} />
          <span>
            {name}
            {nickname && <small>{nickname}</small>}
          </span>
        </span>
      ),
    },
    { header: 'Account number', render: ({ accountNumber }) => accountNumber },
    { header: 'Added', render: ({ createdAt }) => formatDate(createdAt) },
    {
      header: 'Actions',
      hideHeader: true,
      align: 'end',
      render: (beneficiary) => (
        <span className={styles.actions}>
          <ButtonLink href={`/transfers?to=${beneficiary.id}`} size="sm">
            Pay
          </ButtonLink>
          <Button variant="secondary" size="sm" onClick={() => setAction({ type: 'edit', beneficiary })}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setAction({ type: 'remove', beneficiary })}>
            Remove
          </Button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader intro={intro} actions={<Button onClick={() => setAction({ type: 'add' })}>Add beneficiary</Button>} />
      <Card>
        <QueryState query={beneficiaries}>
          {(rows) =>
            rows.length === 0 ? (
              <EmptyState title="No beneficiaries yet">
                <p>Add someone with their 12-digit Haleon account number.</p>
              </EmptyState>
            ) : (
              <DataTable caption="Beneficiaries" columns={columns} rows={rows} rowKey={({ id }) => id} />
            )
          }
        </QueryState>
      </Card>
      {action?.type === 'add' && <BeneficiaryDialog onClose={close} />}
      {action?.type === 'edit' && <BeneficiaryDialog beneficiary={action.beneficiary} onClose={close} />}
      {action?.type === 'remove' && <RemoveBeneficiaryDialog beneficiary={action.beneficiary} onClose={close} />}
    </>
  );
}

function RemoveBeneficiaryDialog({ beneficiary, onClose }: { beneficiary: Beneficiary; onClose: () => void }) {
  const remove = useRemoveBeneficiary();
  const { showSuccess } = useToast();
  return (
    <ConfirmDialog
      title="Remove beneficiary"
      confirmLabel="Remove"
      tone="danger"
      pending={remove.isPending}
      error={remove.error}
      onClose={onClose}
      onConfirm={() =>
        remove.mutate(beneficiary.id, {
          onSuccess: () => {
            showSuccess(`${beneficiary.name} removed`);
            onClose();
          },
        })
      }
    >
      <p>You will need to add {beneficiary.name} again before sending them money. Past transactions are kept.</p>
    </ConfirmDialog>
  );
}
