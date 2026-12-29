import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, QueryState } from '@/components/ui/States';
import { appConfig, goalColors, type DashboardContent } from '@/data';
import { useGoals } from '@/hooks/useGoals';
import { classNames } from '@/lib/classNames';
import { formatWholeMoney } from '@/lib/format';
import type { Goal } from '@/types/banking';
import { GoalDialog } from '../goals/GoalDialog';
import { GoalRing } from '../goals/GoalRing';
import styles from './GoalsPanel.module.scss';
import list from './PanelList.module.scss';

type Editing = Goal | 'new' | null;

export function GoalsPanel({ content, className }: { content: DashboardContent; className?: string }) {
  const goals = useGoals();
  const [editing, setEditing] = useState<Editing>(null);
  const [expanded, setExpanded] = useState(false);
  const limit = appConfig.dashboard.goals;
  const hasMore = (goals.data?.length ?? 0) > limit;

  return (
    <Card
      title={content.goals}
      className={className}
      action={
        hasMore && (
          <button type="button" className={styles.toggle} onClick={() => setExpanded((current) => !current)}>
            {expanded ? 'Show less' : content.viewAll}
          </button>
        )
      }
    >
      <QueryState query={goals} skeletonRows={5}>
        {(rows) =>
          rows.length === 0 ? (
            <EmptyState title="No goals yet">
              <p>Set a target and track how close you are.</p>
            </EmptyState>
          ) : (
            <ul className={classNames(list.list, styles.list)}>
              {rows.slice(0, expanded ? undefined : limit).map((goal, index) => (
                <li key={goal.id}>
                  <button
                    type="button"
                    className={classNames(list.item, styles.goal)}
                    aria-label={`Edit goal ${goal.name}`}
                    onClick={() => setEditing(goal)}
                  >
                    <GoalRing goal={goal} color={goalColors[index % goalColors.length]} />
                    <span className={list.text}>
                      <span className={list.title}>{goal.name}</span>
                      <span className={list.subtitle}>
                        {formatWholeMoney(goal.savedAmount, goal.currency)} of{' '}
                        {formatWholeMoney(goal.targetAmount, goal.currency)}
                      </span>
                    </span>
                    <span className={list.title}>{formatWholeMoney(goal.targetAmount, goal.currency)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
      <Button fullWidth className={styles.add} onClick={() => setEditing('new')}>
        {content.addGoal}
      </Button>
      {editing && (
        <GoalDialog goal={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </Card>
  );
}
