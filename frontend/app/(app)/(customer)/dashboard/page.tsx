import type { Metadata } from 'next';
import { getContent } from '@/data';
import { Dashboard } from '@/features/dashboard/Dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  return <Dashboard content={await getContent('dashboard')} />;
}
