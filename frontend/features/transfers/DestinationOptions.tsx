import { maskAccountNumber } from '@/lib/format';
import type { Account } from '@/types/account';
import type { Beneficiary } from '@/types/banking';
import { accountLabel } from '../accounts/accountLabel';
import { accountDestination, beneficiaryDestination } from './transferValues';

interface DestinationOptionsProps {
  accounts: Account[];
  beneficiaries: Beneficiary[];
}

export function DestinationOptions({ accounts, beneficiaries }: DestinationOptionsProps) {
  return (
    <>
      <option value="">Choose who to pay</option>
      {beneficiaries.length > 0 && (
        <optgroup label="Beneficiaries">
          {beneficiaries.map(({ id, name, nickname, accountNumber }) => (
            <option key={id} value={beneficiaryDestination(id)}>
              {nickname ?? name} {maskAccountNumber(accountNumber)}
            </option>
          ))}
        </optgroup>
      )}
      {accounts.length > 1 && (
        <optgroup label="Your accounts">
          {accounts.map((account) => (
            <option key={account.id} value={accountDestination(account.id)}>
              {accountLabel(account)}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );
}
