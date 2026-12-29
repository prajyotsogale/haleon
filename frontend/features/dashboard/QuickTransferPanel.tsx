import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Avatar } from '@/components/ui/Avatar';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form } from '@/components/ui/Form';
import { EmptyState, QueryState } from '@/components/ui/States';
import { appConfig, type DashboardContent } from '@/data';
import { useAccounts } from '@/hooks/useAccounts';
import { useBeneficiaries } from '@/hooks/useBeneficiaries';
import type { Account } from '@/types/account';
import type { Beneficiary } from '@/types/banking';
import { accountLabel } from '../accounts/accountLabel';
import { DestinationOptions } from '../transfers/DestinationOptions';
import {
  beneficiaryDestination,
  emptyTransfer,
  transferSchema,
  type TransferValues,
} from '../transfers/transferValues';
import { TransferReview } from '../transfers/TransferReview';
import { useTransferFlow } from '../transfers/useTransferFlow';
import styles from './QuickTransferPanel.module.scss';

export function QuickTransferPanel({ content, className }: { content: DashboardContent; className?: string }) {
  const accounts = useAccounts();
  const beneficiaries = useBeneficiaries();
  return (
    <Card title={content.quickTransfer} className={className}>
      <QueryState query={accounts}>
        {(accountRows) => {
          const active = accountRows.filter(({ status }) => status === 'ACTIVE');
          return active.length === 0 ? (
            <EmptyState title="No active account">
              <p>Open an account to start sending money.</p>
            </EmptyState>
          ) : (
            <QueryState query={beneficiaries}>
              {(beneficiaryRows) => <QuickTransferForm accounts={active} beneficiaries={beneficiaryRows} />}
            </QueryState>
          );
        }}
      </QueryState>
    </Card>
  );
}

function QuickTransferForm({ accounts, beneficiaries }: { accounts: Account[]; beneficiaries: Beneficiary[] }) {
  const defaults: TransferValues = { ...emptyTransfer, sourceAccountId: String(accounts[0]?.id ?? '') };
  const { register, handleSubmit, setValue, reset, control, formState } = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: defaults,
  });
  const flow = useTransferFlow(() => reset(defaults));
  const destination = useWatch({ control, name: 'destination' });
  const { errors } = formState;

  return (
    <>
      <PayeePicker
        beneficiaries={beneficiaries}
        selected={destination}
        onSelect={(value) => setValue('destination', value, { shouldValidate: formState.isSubmitted })}
      />
      <Form onSubmit={handleSubmit(flow.review)}>
        <SelectField label="From" error={errors.sourceAccountId?.message} {...register('sourceAccountId')}>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {accountLabel(account)}
            </option>
          ))}
        </SelectField>
        <SelectField label="To" error={errors.destination?.message} {...register('destination')}>
          <DestinationOptions accounts={accounts} beneficiaries={beneficiaries} />
        </SelectField>
        <TextField
          label="Amount"
          inputMode="decimal"
          placeholder="0.00"
          autoComplete="off"
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Button type="submit" fullWidth className={styles.submit}>
          Transfer
        </Button>
      </Form>
      <TransferReview flow={flow} accounts={accounts} beneficiaries={beneficiaries} />
    </>
  );
}

interface PayeePickerProps {
  beneficiaries: Beneficiary[];
  selected: string;
  onSelect: (destination: string) => void;
}

function PayeePicker({ beneficiaries, selected, onSelect }: PayeePickerProps) {
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState('');
  const matches = beneficiaries.filter(({ name, nickname }) =>
    `${name} ${nickname ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  if (beneficiaries.length === 0) {
    return (
      <ButtonLink href="/beneficiaries" variant="secondary" size="sm" className={styles.addPayee}>
        <Plus aria-hidden width="1rem" height="1rem" />
        Add a beneficiary
      </ButtonLink>
    );
  }
  return (
    <div className={styles.payees}>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.search}
          aria-expanded={searching}
          aria-label="Search beneficiaries"
          onClick={() => {
            setSearching((current) => !current);
            setSearch('');
          }}
        >
          <Search aria-hidden width="1.4rem" height="1.4rem" strokeWidth={1.75} />
        </button>
        {matches.slice(0, appConfig.dashboard.quickPayees).map(({ id, name }) => {
          const destination = beneficiaryDestination(id);
          return (
            <button
              key={id}
              type="button"
              title={name}
              aria-label={`Pay ${name}`}
              aria-pressed={destination === selected}
              className={styles.payee}
              onClick={() => onSelect(destination)}
            >
              <Avatar name={name} size="var(--payee-size)" />
            </button>
          );
        })}
        {matches.length === 0 && <p className={styles.noMatch}>No match</p>}
      </div>
      {searching && (
        <TextField
          label="Find a beneficiary"
          hideLabel
          autoFocus
          placeholder="Find a beneficiary"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
    </div>
  );
}
