import type { Metadata } from 'next';
import { getContent } from '@/data';
import { AdminAccountsPage } from '@/features/admin/AdminAccountsPage';

export const metadata: Metadata = { title: 'Accounts' };

export default async function Page({ searchParams }: PageProps<'/admin/accounts'>) {
  const [{ adminAccounts }, { search }] = await Promise.all([getContent('pages'), searchParams]);
  const text = typeof search === 'string' ? search : undefined;
  return <AdminAccountsPage key={text} intro={adminAccounts} search={text} />;
}
