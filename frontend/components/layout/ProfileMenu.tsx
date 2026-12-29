'use client';

import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCurrentUser, useSession } from '@/components/providers/SessionProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import type { NavigationItem } from '@/data';
import styles from './ProfileMenu.module.scss';

export function ProfileMenu({ items }: { items: NavigationItem[] }) {
  const user = useCurrentUser();
  const { signOut } = useSession();
  const { showError } = useToast();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    function closeOnOutsidePress(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={styles.container}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-label={`Profile menu for ${user.name}`}
        onClick={() => setOpen((current) => !current)}
      >
        <Avatar name={user.name} size="var(--header-control)" />
      </button>
      {open && (
        <div className={styles.panel}>
          <p className={styles.name}>{user.name}</p>
          <p className={styles.email}>{user.email}</p>
          <ul>
            {items.map(({ href, label, icon }) => (
              <li key={href}>
                <Link href={href} className={styles.item} onClick={() => setOpen(false)}>
                  <Icon name={icon} />
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <button type="button" className={styles.item} onClick={() => void signOut().catch(showError)}>
                <LogOut aria-hidden width="1.25rem" height="1.25rem" strokeWidth={1.75} />
                Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
