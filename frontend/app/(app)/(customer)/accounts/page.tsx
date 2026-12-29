import type { Metadata } from 'next';
import { getContent } from '@/data';
import { AccountsPage } from '@/features/accounts/AccountsPage';

export const metadata: Metadata = { title: 'Accounts' };

export default async function Page() {
  return <AccountsPage intro={(await getContent('pages')).accounts} />;
}
