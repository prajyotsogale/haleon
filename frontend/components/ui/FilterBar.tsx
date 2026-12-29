import type { ReactNode } from 'react';
import styles from './FilterBar.module.scss';

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div role="search" aria-label="Filters" className={styles.bar}>
      {children}
    </div>
  );
}
