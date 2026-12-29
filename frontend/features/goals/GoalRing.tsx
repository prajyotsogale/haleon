import type { CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { goalIcons } from '@/data';
import type { Goal } from '@/types/banking';
import styles from './GoalRing.module.scss';

export function GoalRing({ goal, color = 'var(--chart-teal)' }: { goal: Goal; color?: string }) {
  const progress = Math.min(100, (goal.savedAmount / goal.targetAmount) * 100);
  return (
    <span className={styles.ring} style={{ '--ring-color': color } as CSSProperties}>
      <svg aria-hidden viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="29" className={styles.track} />
        {progress > 0 && (
          <circle cx="32" cy="32" r="29" pathLength="100" strokeDasharray={`${progress} 100`} className={styles.progress} />
        )}
      </svg>
      <Icon name={goalIcons[goal.icon].icon} />
    </span>
  );
}
