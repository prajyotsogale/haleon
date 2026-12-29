import type { ReactNode } from 'react';
import type { PageIntro } from '@/data';
import styles from './PageHeader.module.scss';

export function PageHeader({ intro, actions }: { intro: PageIntro; actions?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div>
        <h1>{intro.title}</h1>
        <p>{intro.description}</p>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
