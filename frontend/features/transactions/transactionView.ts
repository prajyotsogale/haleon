import { failureLabels, transactionTypeLabels } from '@/data';
import { formatMoney } from '@/lib/format';
import type { Transaction, TransactionParty } from '@/types/transaction';

function counterparty({ direction, source, destination }: Transaction): TransactionParty | null {
  return direction === 'CREDIT' ? source : destination;
}

export function transactionTitle(transaction: Transaction): string {
  if (transaction.direction === 'INTERNAL') {
    return 'Own account transfer';
  }
  return counterparty(transaction)?.name ?? transactionTypeLabels[transaction.type];
}

export function signedAmount({ direction, amount, currency, status }: Transaction): string {
  const sign = status === 'FAILED' || direction === 'INTERNAL' ? '' : direction === 'DEBIT' ? '-' : '+';
  return `${sign}${formatMoney(amount, currency)}`;
}

export function ownAccountNumber({ direction, source, destination }: Transaction): string {
  return (direction === 'CREDIT' ? destination : source)?.accountNumber ?? '';
}

export function failureReason({ failureCode }: Transaction): string | null {
  return failureCode && failureLabels[failureCode];
}
