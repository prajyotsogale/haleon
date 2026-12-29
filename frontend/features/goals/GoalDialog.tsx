'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog, MutationError } from '@/components/ui/Dialog';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { EmptyState, QueryState } from '@/components/ui/States';
import { goalIcons } from '@/data';
import { useAccounts } from '@/hooks/useAccounts';
import { useRemoveGoal, useSaveGoal } from '@/hooks/useGoals';
import type { Account } from '@/types/account';
import type { Goal } from '@/types/banking';
import { accountLabel } from '../accounts/accountLabel';
import { goalSchema, toGoalRequest, toGoalValues, type GoalValues } from './goalForm';

interface GoalDialogProps {
  goal?: Goal;
  onClose: () => void;
}

export function GoalDialog({ goal, onClose }: GoalDialogProps) {
  const accounts = useAccounts();
  return (
    <Dialog title={goal ? 'Edit goal' : 'Add new goal'} onClose={onClose}>
      <QueryState query={accounts}>
        {(rows) => {
          const available = rows.filter(({ status }) => status !== 'CLOSED');
          return available.length === 0 ? (
            <EmptyState title="Open an account first">
              <p>A goal sets aside part of an account balance.</p>
            </EmptyState>
          ) : (
            <GoalForm goal={goal} accounts={available} onClose={onClose} />
          );
        }}
      </QueryState>
    </Dialog>
  );
}

function GoalForm({ goal, accounts, onClose }: GoalDialogProps & { accounts: Account[] }) {
  const { register, handleSubmit, formState: { errors } } = useForm<GoalValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: toGoalValues(goal, accounts[0]?.id),
  });
  const { showSuccess } = useToast();
  const saveGoal = useSaveGoal(goal?.id);
  const removeGoal = useRemoveGoal();
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const pending = saveGoal.isPending || removeGoal.isPending;

  function finish(message: string) {
    showSuccess(message);
    onClose();
  }

  return (
    <Form
      onSubmit={handleSubmit((values) =>
        saveGoal.mutate(toGoalRequest(values), { onSuccess: () => finish('Goal saved') }),
      )}
    >
      <MutationError error={saveGoal.error} />
      <FormRow>
        <TextField label="Name" error={errors.name?.message} {...register('name')} />
        <SelectField label="Icon" {...register('icon')}>
          {Object.entries(goalIcons).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
      </FormRow>
      <SelectField
        label="Account"
        hint="The money stays in this account."
        error={errors.accountId?.message}
        {...register('accountId')}
      >
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {accountLabel(account)}
          </option>
        ))}
      </SelectField>
      <FormRow>
        <TextField label="Target amount" inputMode="decimal" error={errors.targetAmount?.message} {...register('targetAmount')} />
        <TextField label="Set aside so far" inputMode="decimal" error={errors.savedAmount?.message} {...register('savedAmount')} />
      </FormRow>
      <TextField label="Target date (optional)" type="date" {...register('targetDate')} />
      <FormActions>
        {goal && (
          <Button variant="ghost" disabled={pending} onClick={() => setConfirmingRemoval(true)}>
            Delete goal
          </Button>
        )}
        <Button type="submit" pending={saveGoal.isPending}>
          Save goal
        </Button>
      </FormActions>
      {goal && confirmingRemoval && (
        <ConfirmDialog
          title="Delete goal"
          confirmLabel="Delete goal"
          tone="danger"
          pending={removeGoal.isPending}
          error={removeGoal.error}
          onClose={() => setConfirmingRemoval(false)}
          onConfirm={() => removeGoal.mutate(goal.id, { onSuccess: () => finish('Goal deleted') })}
        >
          <p>{goal.name} will be removed. The money stays in your account.</p>
        </ConfirmDialog>
      )}
    </Form>
  );
}
