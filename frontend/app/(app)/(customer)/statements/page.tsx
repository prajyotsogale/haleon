import type { Metadata } from 'next';
import { getContent } from '@/data';
import { StatementsPage } from '@/features/statements/StatementsPage';

export const metadata: Metadata = { title: 'Statements' };

export default async function Page({ searchParams }: PageProps<'/statements'>) {
  const [{ statements }, { account }] = await Promise.all([getContent('pages'), searchParams]);
  return <StatementsPage intro={statements} accountId={typeof account === 'string' ? Number(account) : undefined} />;
}
