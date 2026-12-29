import { useState, type FormEvent } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog, MutationError } from '@/components/ui/Dialog';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form, FormActions } from '@/components/ui/Form';
import { accountStatusLabels } from '@/data';
import { useSetAccountStatus } from '@/hooks/useAdmin';
import type { Account, AccountStatus } from '@/types/account';

interface AccountStatusDialogProps {
  account: Account;
  canClose: boolean;
  onClose: () => void;
}

export function AccountStatusDialog({ account, canClose, onClose }: AccountStatusDialogProps) {
  const toggled: AccountStatus = account.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
  const choices: AccountStatus[] = canClose ? [toggled, 'CLOSED'] : [toggled];
  const [status, setStatus] = useState<AccountStatus>(toggled);
  const [reason, setReason] = useState('');
  const { showSuccess } = useToast();
  const changeStatus = useSetAccountStatus(account.id);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    changeStatus.mutate(
      { status, reason: reason.trim() },
      {
        onSuccess: () => {
          showSuccess(`Account is now ${accountStatusLabels[status].toLowerCase()}`);
          onClose();
        },
      },
    );
  }

  return (
    <Dialog title="Change account status" onClose={onClose}>
      <Form onSubmit={handleSubmit}>
        <MutationError error={changeStatus.error} />
        <SelectField
          label="New status"
          hint={status === 'CLOSED' ? 'Closing is permanent and needs a zero balance.' : undefined}
          value={status}
          onChange={(event) => setStatus(event.target.value as AccountStatus)}
        >
          {choices.map((choice) => (
            <option key={choice} value={choice}>
              {accountStatusLabels[choice]}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Reason"
          hint="Recorded in the audit log."
          maxLength={200}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={status === 'ACTIVE' ? 'primary' : 'danger'} disabled={!reason.trim()} pending={changeStatus.isPending}>
            Change status
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
