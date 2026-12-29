import type { Metadata } from 'next';
import { getContent } from '@/data';
import { TransfersPage } from '@/features/transfers/TransfersPage';

export const metadata: Metadata = { title: 'Transfers' };

export default async function Page({ searchParams }: PageProps<'/transfers'>) {
  const [{ transfers }, { from, to }] = await Promise.all([getContent('pages'), searchParams]);
  return (
    <TransfersPage
      intro={transfers}
      sourceAccountId={typeof from === 'string' ? from : undefined}
      beneficiaryId={typeof to === 'string' ? to : undefined}
    />
  );
}
