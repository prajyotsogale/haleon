import type { Metadata } from 'next';
import { directionLabels, getContent } from '@/data';
import { TransactionsPage } from '@/features/transactions/TransactionsPage';
import type { TransactionDirection } from '@/types/transaction';

export const metadata: Metadata = { title: 'Transactions' };

function isDirection(value: unknown): value is TransactionDirection {
  return typeof value === 'string' && value in directionLabels;
}

export default async function Page({ searchParams }: PageProps<'/transactions'>) {
  const [{ transactions }, params] = await Promise.all([getContent('pages'), searchParams]);
  const search = typeof params.search === 'string' ? params.search : undefined;
  const direction = isDirection(params.direction) ? params.direction : undefined;
  return <TransactionsPage key={`${search}|${direction}`} intro={transactions} search={search} direction={direction} />;
}
