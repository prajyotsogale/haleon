'use client';

import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog, MutationError } from '@/components/ui/Dialog';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form, FormActions } from '@/components/ui/Form';
import { accountTypeLabels } from '@/data';
import { useOpenAccount } from '@/hooks/useAccounts';
import type { AccountType } from '@/types/account';

export function OpenAccountDialog({ onClose }: { onClose: () => void }) {
  const [accountType, setAccountType] = useState<AccountType>('SAVINGS');
  const [nickname, setNickname] = useState('');
  const { showSuccess } = useToast();
  const openAccount = useOpenAccount();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    openAccount.mutate(
      { accountType, nickname: nickname.trim() || undefined },
      {
        onSuccess: () => {
          showSuccess('Account opened');
          onClose();
        },
      },
    );
  }

  return (
    <Dialog title="Open an account" onClose={onClose}>
      <Form onSubmit={handleSubmit}>
        <MutationError error={openAccount.error} />
        <SelectField
          label="Account type"
          value={accountType}
          onChange={(event) => setAccountType(event.target.value as AccountType)}
        >
          {Object.entries(accountTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Nickname (optional)"
          maxLength={60}
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
        />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" pending={openAccount.isPending}>
            Open account
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
