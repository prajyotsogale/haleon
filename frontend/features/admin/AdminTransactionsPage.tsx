'use client';

import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useAdminTransactions } from '@/hooks/useAdmin';
import { useFilter } from '@/hooks/useFilter';
import type { TransactionFilter } from '@/types/transaction';
import { TransactionFilters } from '../transactions/TransactionFilters';
import { AdminTransactionTable } from './AdminTransactionTable';

export function AdminTransactionsPage({ intro }: { intro: PageIntro }) {
  const { filter, update, setPage } = useFilter<TransactionFilter>({});
  const transactions = useAdminTransactions(filter);
  return (
    <>
      <PageHeader intro={intro} />
      <Card>
        <TransactionFilters staff filter={filter} onChange={update} />
        <QueryState query={transactions} skeletonRows={8}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title="No transactions found" />
            ) : (
              <>
                <AdminTransactionTable transactions={page.content} />
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
    </>
  );
}
