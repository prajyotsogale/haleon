'use client';

import { Bell, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/ui/Logo';
import type { NavigationItem } from '@/data';
import { useUnreadCount } from '@/hooks/useNotifications';
import { classNames } from '@/lib/classNames';
import styles from './Header.module.scss';
import { ProfileMenu } from './ProfileMenu';

interface HeaderProps {
  items: NavigationItem[];
  menuItems: NavigationItem[];
  searchPath: string;
  searchLabel: string;
}

function findCurrent(items: NavigationItem[], pathname: string): string | undefined {
  return items
    .map((item) => item.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

export function Header({ items, menuItems, searchPath, searchLabel }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: unread = 0 } = useUnreadCount();
  const current = findCurrent(items, pathname);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('search')?.toString().trim();
    router.push(text ? `${searchPath}?search=${encodeURIComponent(text)}` : searchPath);
    setMenuOpen(false);
  }

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.home}>
        <Logo />
      </Link>

      <div id="main-menu" className={classNames(styles.menu, menuOpen && styles.open)}>
        <nav aria-label="Main">
          <ul className={styles.items}>
            {items.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={href === current ? 'page' : undefined}
                  className={styles.item}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form role="search" className={styles.search} onSubmit={handleSearch}>
          <Search aria-hidden width="1.4rem" height="1.4rem" strokeWidth={1.75} />
          <input type="search" name="search" placeholder="Search" aria-label={searchLabel} />
        </form>
      </div>

      <div className={styles.controls}>
        <Link
          href="/notifications"
          className={styles.control}
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        >
          <Bell aria-hidden width="1.4rem" height="1.4rem" strokeWidth={1.75} />
          {unread > 0 && <span className={styles.dot} />}
        </Link>
        <ProfileMenu items={menuItems} />
        <button
          type="button"
          className={classNames(styles.control, styles.menuButton)}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          aria-label="Menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
    </header>
  );
}
