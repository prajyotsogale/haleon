'use client';

import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/States';
import { TextLink } from '@/components/ui/TextLink';
import type { PageIntro } from '@/data';
import { useAdminOverview, useAdminTransactions } from '@/hooks/useAdmin';
import { formatMoney } from '@/lib/format';
import type { AdminOverview } from '@/types/admin';
import styles from './Admin.module.scss';
import { AdminTransactionTable } from './AdminTransactionTable';

const RECENT_SIZE = 8;

function toFigures(overview: AdminOverview) {
  return [
    { term: 'Customers', value: overview.customers },
    { term: 'Active accounts', value: overview.activeAccounts },
    { term: 'Frozen accounts', value: overview.frozenAccounts },
    { term: 'Total deposits held', value: formatMoney(overview.totalDeposits, overview.currency) },
    { term: 'Moved today', value: formatMoney(overview.volumeToday, overview.currency) },
    { term: 'Completed today', value: overview.completedToday },
    { term: 'Failed today', value: overview.failedToday },
  ];
}

export function AdminOverviewPage({ intro }: { intro: PageIntro }) {
  const overview = useAdminOverview();
  const recent = useAdminTransactions({ size: RECENT_SIZE });
  return (
    <>
      <PageHeader intro={intro} />
      <QueryState query={overview}>
        {(data) => (
          <dl className={styles.figures}>
            {toFigures(data).map(({ term, value }) => (
              <div key={term} className={styles.figure}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </QueryState>
      <Card title="Latest transactions" action={<TextLink href="/admin/transactions">View all</TextLink>}>
        <QueryState query={recent}>
          {({ content }) =>
            content.length === 0 ? <EmptyState title="No transactions yet" /> : <AdminTransactionTable transactions={content} />
          }
        </QueryState>
      </Card>
    </>
  );
}
