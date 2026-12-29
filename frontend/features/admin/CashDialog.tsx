import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormError } from '@/components/ui/Form';
import { usePostCash } from '@/hooks/useAdmin';
import { useIdempotencyKey } from '@/hooks/useIdempotencyKey';
import { formatMoney } from '@/lib/format';
import { isValidAmount } from '@/lib/money';
import { getErrorMessage } from '@/services/api-error';
import type { Account } from '@/types/account';

const cashSchema = z.object({
  operation: z.enum(['deposits', 'withdrawals']),
  amount: z.string().trim().refine(isValidAmount, 'Enter an amount such as 250 or 250.50'),
  description: z.string().trim().max(140, 'Use 140 characters or fewer'),
});

type CashValues = z.infer<typeof cashSchema>;

export function CashDialog({ account, onClose }: { account: Account; onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<CashValues>({
    resolver: zodResolver(cashSchema),
    defaultValues: { operation: 'deposits', amount: '', description: '' },
  });
  const { key, renewAfterFailure } = useIdempotencyKey();
  const { showSuccess } = useToast();
  const postCash = usePostCash(account.id);

  function submit({ operation, amount, description }: CashValues) {
    postCash.mutate(
      { operation, request: { amount, description: description || undefined }, idempotencyKey: key },
      {
        onSuccess: (transaction) => {
          const verb = operation === 'deposits' ? 'deposited' : 'withdrawn';
          showSuccess(`${formatMoney(transaction.amount, transaction.currency)} ${verb}`);
          onClose();
        },
        onError: (error) => {
          renewAfterFailure(error);
          setError('root', { message: getErrorMessage(error) });
        },
      },
    );
  }

  return (
    <Dialog title={`Cash for ${account.ownerName}`} onClose={onClose}>
      <Form onSubmit={handleSubmit(submit)}>
        <FormError>{errors.root?.message}</FormError>
        <SelectField
          label="Operation"
          hint={`Account ${account.accountNumber}, balance ${formatMoney(account.balance, account.currency)}`}
          {...register('operation')}
        >
          <option value="deposits">Deposit</option>
          <option value="withdrawals">Withdrawal</option>
        </SelectField>
        <TextField label="Amount" inputMode="decimal" autoComplete="off" error={errors.amount?.message} {...register('amount')} />
        <TextField label="Note (optional)" error={errors.description?.message} {...register('description')} />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" pending={postCash.isPending}>
            Post cash
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
