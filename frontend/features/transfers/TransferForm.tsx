import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { categories, transferCategories } from '@/data';
import { formatMoney } from '@/lib/format';
import type { Account } from '@/types/account';
import type { Beneficiary } from '@/types/banking';
import type { Transaction } from '@/types/transaction';
import { accountLabel } from '../accounts/accountLabel';
import { DestinationOptions } from './DestinationOptions';
import { beneficiaryDestination, emptyTransfer, transferSchema, type TransferValues } from './transferValues';
import { TransferReview } from './TransferReview';
import { useTransferFlow } from './useTransferFlow';

interface TransferFormProps {
  accounts: Account[];
  beneficiaries: Beneficiary[];
  sourceAccountId?: string;
  beneficiaryId?: string;
  onCompleted: (transaction: Transaction) => void;
}

export function TransferForm({
  accounts, beneficiaries, sourceAccountId, beneficiaryId, onCompleted,
}: TransferFormProps) {
  const source = accounts.find(({ id }) => String(id) === sourceAccountId) ?? accounts[0];
  const beneficiary = beneficiaries.find(({ id }) => String(id) === beneficiaryId);
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      ...emptyTransfer,
      sourceAccountId: String(source?.id ?? ''),
      destination: beneficiary ? beneficiaryDestination(beneficiary.id) : '',
    },
  });
  const selectedId = useWatch({ control, name: 'sourceAccountId' });
  const selected = accounts.find(({ id }) => String(id) === selectedId);
  const flow = useTransferFlow((transaction) => {
    reset({ ...emptyTransfer, sourceAccountId: selectedId });
    onCompleted(transaction);
  });

  return (
    <>
      <Form onSubmit={handleSubmit(flow.review)}>
        <SelectField
          label="From"
          hint={selected && `Available: ${formatMoney(selected.balance, selected.currency)}`}
          error={errors.sourceAccountId?.message}
          {...register('sourceAccountId')}
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {accountLabel(account)}
            </option>
          ))}
        </SelectField>
        <SelectField label="To" error={errors.destination?.message} {...register('destination')}>
          <DestinationOptions accounts={accounts} beneficiaries={beneficiaries} />
        </SelectField>
        <FormRow>
          <TextField
            label="Amount"
            inputMode="decimal"
            placeholder="0.00"
            autoComplete="off"
            error={errors.amount?.message}
            {...register('amount')}
          />
          <SelectField label="Category" {...register('category')}>
            {transferCategories.map((category) => (
              <option key={category} value={category}>
                {categories[category].label}
              </option>
            ))}
          </SelectField>
        </FormRow>
        <TextField label="Note (optional)" error={errors.description?.message} {...register('description')} />
        <FormActions>
          <Button type="submit">Review transfer</Button>
        </FormActions>
      </Form>
      <TransferReview flow={flow} accounts={accounts} beneficiaries={beneficiaries} />
    </>
  );
}
