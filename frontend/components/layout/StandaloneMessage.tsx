import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';
import styles from './StandaloneMessage.module.scss';

interface StandaloneMessageProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export function StandaloneMessage({ title, description, children }: StandaloneMessageProps) {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <Logo />
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </main>
  );
}
