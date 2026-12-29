import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AccountDetailPage } from '@/features/accounts/AccountDetailPage';

export const metadata: Metadata = { title: 'Account' };

export default async function Page({ params }: PageProps<'/accounts/[id]'>) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    notFound();
  }
  return <AccountDetailPage id={id} />;
}
