import type { Metadata } from 'next';
import { getContent } from '@/data';
import { UsersPage } from '@/features/admin/UsersPage';

export const metadata: Metadata = { title: 'Users' };

export default async function Page({ searchParams }: PageProps<'/admin/users'>) {
  const [{ adminUsers }, { search }] = await Promise.all([getContent('pages'), searchParams]);
  const text = typeof search === 'string' ? search : undefined;
  return <UsersPage key={text} intro={adminUsers} search={text} />;
}
