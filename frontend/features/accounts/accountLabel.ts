import { accountTypeLabels } from '@/data';
import { maskAccountNumber } from '@/lib/format';
import type { Account } from '@/types/account';

export function accountName({ nickname, accountType }: Account): string {
  return nickname ?? accountTypeLabels[accountType];
}

export function accountLabel(account: Account): string {
  return `${accountName(account)} ${maskAccountNumber(account.accountNumber)}`;
}
