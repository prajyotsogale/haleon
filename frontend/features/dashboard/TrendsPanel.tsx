import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, QueryState } from '@/components/ui/States';
import { TextLink } from '@/components/ui/TextLink';
import { appConfig, categories, type DashboardContent } from '@/data';
import { useCashFlow } from '@/hooks/useCashFlow';
import { classNames } from '@/lib/classNames';
import { formatChange, formatMoney } from '@/lib/format';
import { relativeChange } from '@/lib/money';
import list from './PanelList.module.scss';
import styles from './TrendsPanel.module.scss';

function Change({ current, previous }: { current: number; previous: number }) {
  const change = relativeChange(current, previous);
  if (change === null) {
    return <span className={styles.change}>New</span>;
  }
  return (
    <span className={classNames(styles.change, change > 0 ? styles.higher : styles.lower)}>
      {formatChange(change)}
      <span className="visuallyHidden"> compared with last month</span>
    </span>
  );
}

export function TrendsPanel({ content, className }: { content: DashboardContent; className?: string }) {
  const report = useCashFlow();
  return (
    <Card
      title={content.trends}
      className={className}
      action={<TextLink href="/transactions?direction=DEBIT">{content.viewAll}</TextLink>}
    >
      <QueryState query={report} skeletonRows={5}>
        {({ currency, spending }) =>
          spending.categories.length === 0 ? (
            <EmptyState title="Nothing to compare yet">
              <p>Changes from month to month appear here.</p>
            </EmptyState>
          ) : (
            <ul className={list.list}>
              {spending.categories.slice(0, appConfig.dashboard.trends).map(({ category, total, previousTotal }) => (
                <li key={category} className={list.item}>
                  <span className={list.symbol}>
                    <Icon name={categories[category].icon} />
                  </span>
                  <span className={classNames(list.text, list.title)}>{categories[category].label}</span>
                  <span className={list.figures}>
                    <span className={list.title}>{formatMoney(total, currency)}</span>
                    <Change current={total} previous={previousTotal} />
                  </span>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </Card>
  );
}
