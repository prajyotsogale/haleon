import type { Metadata } from 'next';
import { getContent } from '@/data';
import { AdminTransactionsPage } from '@/features/admin/AdminTransactionsPage';

export const metadata: Metadata = { title: 'Transactions' };

export default async function Page() {
  return <AdminTransactionsPage intro={(await getContent('pages')).adminTransactions} />;
}
