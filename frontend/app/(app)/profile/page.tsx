import type { Metadata } from 'next';
import { getContent } from '@/data';
import { ProfilePage } from '@/features/profile/ProfilePage';

export const metadata: Metadata = { title: 'Profile' };

export default async function Page() {
  return <ProfilePage intro={(await getContent('pages')).profile} />;
}
