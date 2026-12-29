'use client';

import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useFilter } from '@/hooks/useFilter';
import { useTransactions } from '@/hooks/useTransactions';
import type { TransactionDirection, TransactionFilter } from '@/types/transaction';
import { TransactionFilters } from './TransactionFilters';
import { TransactionTable } from './TransactionTable';

interface TransactionsPageProps {
  intro: PageIntro;
  search?: string;
  direction?: TransactionDirection;
}

export function TransactionsPage({ intro, search, direction }: TransactionsPageProps) {
  const { filter, update, setPage } = useFilter<TransactionFilter>({ search, direction });
  const transactions = useTransactions(filter);

  return (
    <>
      <PageHeader intro={intro} />
      <Card>
        <TransactionFilters filter={filter} onChange={update} />
        <QueryState query={transactions} skeletonRows={8}>
          {(page) =>
            page.content.length === 0 ? (
              <EmptyState title="No transactions found">
                <p>Try a different search or clear a filter.</p>
              </EmptyState>
            ) : (
              <>
                <TransactionTable transactions={page.content} layout="all" />
                <Pagination page={page} onChange={setPage} />
              </>
            )
          }
        </QueryState>
      </Card>
    </>
  );
}
