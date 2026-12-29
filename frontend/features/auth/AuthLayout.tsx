import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';
import type { AuthContent } from '@/data';
import styles from './AuthLayout.module.scss';

export function AuthLayout({ content, children }: { content: AuthContent; children: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <aside className={styles.intro}>
          <p className={styles.tagline}>{content.tagline}</p>
          <ul>
            {content.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </aside>
        <div className={styles.content}>
          <Logo />
          {children}
          <p className={styles.disclaimer}>{content.disclaimer}</p>
        </div>
      </div>
    </main>
  );
}
