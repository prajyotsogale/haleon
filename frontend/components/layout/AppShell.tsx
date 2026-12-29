'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useCurrentUser } from '@/components/providers/SessionProvider';
import type { Navigation } from '@/data';
import { isStaff, visibleItems } from '@/lib/roles';
import styles from './AppShell.module.scss';
import { Header } from './Header';

export function AppShell({ navigation, children }: { navigation: Navigation; children: ReactNode }) {
  const user = useCurrentUser();
  const pathname = usePathname();
  const customer = user.roles.includes('ROLE_CUSTOMER');
  const inStaffArea = isStaff(user) && (pathname.startsWith('/admin') || !customer);

  return (
    <div className={styles.frame}>
      <Header
        items={visibleItems(inStaffArea ? navigation.staff : navigation.customer, user)}
        menuItems={visibleItems(navigation.profileMenu, user)}
        searchPath={inStaffArea ? '/admin/users' : '/transactions'}
        searchLabel={inStaffArea ? 'Search users' : 'Search transactions'}
      />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
