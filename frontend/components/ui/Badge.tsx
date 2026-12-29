import type { ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './Badge.module.scss';

export type BadgeTone = 'neutral' | 'positive' | 'negative' | 'warning';

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={classNames(styles.badge, styles[tone])}>{children}</span>;
}
