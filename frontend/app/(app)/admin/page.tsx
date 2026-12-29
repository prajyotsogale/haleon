import type { Metadata } from 'next';
import { getContent } from '@/data';
import { AdminOverviewPage } from '@/features/admin/AdminOverviewPage';

export const metadata: Metadata = { title: 'Overview' };

export default async function Page() {
  return <AdminOverviewPage intro={(await getContent('pages')).adminOverview} />;
}
