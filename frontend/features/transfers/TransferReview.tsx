import { ConfirmDialog } from '@/components/ui/Dialog';
import { DefinitionList } from '@/components/ui/DefinitionList';
import { categories } from '@/data';
import { formatMoney, maskAccountNumber } from '@/lib/format';
import type { Account } from '@/types/account';
import type { Beneficiary } from '@/types/banking';
import { accountLabel } from '../accounts/accountLabel';
import { accountDestination, beneficiaryDestination } from './transferValues';
import type { TransferFlow } from './useTransferFlow';

interface TransferReviewProps {
  flow: TransferFlow;
  accounts: Account[];
  beneficiaries: Beneficiary[];
}

function describeDestination(destination: string, accounts: Account[], beneficiaries: Beneficiary[]): string {
  const account = accounts.find(({ id }) => accountDestination(id) === destination);
  if (account) {
    return accountLabel(account);
  }
  const beneficiary = beneficiaries.find(({ id }) => beneficiaryDestination(id) === destination);
  return beneficiary ? `${beneficiary.name} ${maskAccountNumber(beneficiary.accountNumber)}` : '';
}

export function TransferReview({ flow, accounts, beneficiaries }: TransferReviewProps) {
  const { reviewing, confirm, cancel, pending, outcomeUnknown } = flow;
  const source = accounts.find(({ id }) => String(id) === reviewing?.sourceAccountId);
  if (!reviewing || !source) {
    return null;
  }
  return (
    <ConfirmDialog
      title="Confirm transfer"
      confirmLabel={outcomeUnknown ? 'Try again' : 'Send money'}
      pending={pending}
      onConfirm={confirm}
      onClose={cancel}
    >
      <DefinitionList
        items={[
          { term: 'Amount', value: formatMoney(Number(reviewing.amount), source.currency) },
          { term: 'From', value: accountLabel(source) },
          { term: 'To', value: describeDestination(reviewing.destination, accounts, beneficiaries) },
          { term: 'Category', value: categories[reviewing.category].label },
          ...(reviewing.description ? [{ term: 'Note', value: reviewing.description }] : []),
        ]}
      />
      {outcomeUnknown && (
        <p role="alert">We could not confirm the result. Trying again is safe: this transfer is only paid once.</p>
      )}
    </ConfirmDialog>
  );
}
