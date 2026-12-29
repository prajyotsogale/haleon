import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { EmptyState, QueryState } from '@/components/ui/States';
import { TextLink } from '@/components/ui/TextLink';
import { appConfig, type DashboardContent } from '@/data';
import { useTransactions } from '@/hooks/useTransactions';
import { formatDateTime } from '@/lib/format';
import { ownAccountNumber, signedAmount, transactionTitle } from '../transactions/transactionView';
import list from './PanelList.module.scss';

interface PanelProps {
  content: DashboardContent;
  className?: string;
}

export function RecentTransactionsPanel({ content, className }: PanelProps) {
  const transactions = useTransactions({ status: 'COMPLETED', size: appConfig.dashboard.recentTransactions });
  return (
    <Card
      title={content.recentTransactions}
      className={className}
      action={<TextLink href="/transactions">{content.viewAll}</TextLink>}
    >
      <QueryState query={transactions}>
        {({ content: rows }) =>
          rows.length === 0 ? (
            <EmptyState title="No transactions yet">
              <p>Payments appear here as soon as they happen.</p>
            </EmptyState>
          ) : (
            <ul className={list.list}>
              {rows.map((transaction) => {
                const title = transactionTitle(transaction);
                return (
                  <li key={transaction.id} className={list.item}>
                    <Avatar name={title} />
                    <span className={list.text}>
                      <span className={list.title}>{title}</span>
                      <span className={list.subtitle}>{formatDateTime(transaction.createdAt)}</span>
                    </span>
                    <span className={list.figures}>
                      <span className={list.title}>{signedAmount(transaction)}</span>
                      <span className={list.subtitle}>{ownAccountNumber(transaction)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )
        }
      </QueryState>
    </Card>
  );
}
