import { Badge } from '@/components/ui/Badge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { categories, transactionStatusLabels } from '@/data';
import { formatDateTime, formatMoney } from '@/lib/format';
import type { Transaction } from '@/types/transaction';
import styles from './TransactionTable.module.scss';
import { failureReason, ownAccountNumber, signedAmount, transactionTitle } from './transactionView';

const detailColumns: Column<Transaction>[] = [
  { header: 'Date', render: ({ createdAt }) => formatDateTime(createdAt) },
  {
    header: 'Details',
    render: (transaction) => (
      <span className={styles.details}>
        {transactionTitle(transaction)}
        <small>{transaction.description ?? transaction.reference}</small>
      </span>
    ),
  },
  { header: 'Category', render: ({ category }) => categories[category].label },
];

const accountColumn: Column<Transaction> = { header: 'Account', render: ownAccountNumber };

const statusColumn: Column<Transaction> = {
  header: 'Status',
  render: (transaction) => (
    <Badge tone={transaction.status === 'FAILED' ? 'negative' : 'positive'}>
      {failureReason(transaction) ?? transactionStatusLabels[transaction.status]}
    </Badge>
  ),
};

const amountColumn: Column<Transaction> = { header: 'Amount', align: 'end', render: signedAmount };

const balanceColumn: Column<Transaction> = {
  header: 'Balance',
  align: 'end',
  render: ({ balanceAfter, currency }) => (balanceAfter === null ? '–' : formatMoney(balanceAfter, currency)),
};

const layouts = {
  all: [...detailColumns, accountColumn, statusColumn, amountColumn],
  account: [...detailColumns, statusColumn, amountColumn, balanceColumn],
  statement: [...detailColumns, amountColumn, balanceColumn],
};

interface TransactionTableProps {
  transactions: Transaction[];
  layout: keyof typeof layouts;
}

export function TransactionTable({ transactions, layout }: TransactionTableProps) {
  return (
    <DataTable caption="Transactions" columns={layouts[layout]} rows={transactions} rowKey={({ id }) => id} />
  );
}
