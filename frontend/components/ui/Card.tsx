import type { ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './Card.module.scss';

interface CardProps {
  title?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Card({ title, action, className, children }: CardProps) {
  return (
    <section className={classNames(styles.card, className)} aria-label={title}>
      {title && (
        <header className={styles.header}>
          <h2>{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
