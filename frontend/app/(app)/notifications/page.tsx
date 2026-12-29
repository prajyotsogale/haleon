import type { Metadata } from 'next';
import { getContent } from '@/data';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';

export const metadata: Metadata = { title: 'Notifications' };

export default async function Page() {
  return <NotificationsPage intro={(await getContent('pages')).notifications} />;
}
