import type { ReactNode } from 'react';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { getContent } from '@/data';

export default async function Layout({ children }: { children: ReactNode }) {
  return <AuthLayout content={await getContent('auth')}>{children}</AuthLayout>;
}
