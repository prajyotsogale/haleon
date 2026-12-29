import { Badge } from '@/components/ui/Badge';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { transactionStatusLabels, transactionTypeLabels } from '@/data';
import { formatDateTime, formatMoney } from '@/lib/format';
import type { Transaction, TransactionParty } from '@/types/transaction';
import { failureReason } from '../transactions/transactionView';
import styles from './Admin.module.scss';

function Party({ party }: { party: TransactionParty | null }) {
  return party ? (
    <span className={styles.stacked}>
      {party.name}
      <small>{party.accountNumber}</small>
    </span>
  ) : (
    'Cash'
  );
}

const columns: Column<Transaction>[] = [
  { header: 'Date', render: ({ createdAt }) => formatDateTime(createdAt) },
  {
    header: 'Type',
    render: ({ type, reference }) => (
      <span className={styles.stacked}>
        {transactionTypeLabels[type]}
        <small>{reference}</small>
      </span>
    ),
  },
  { header: 'From', render: ({ source }) => <Party party={source} /> },
  { header: 'To', render: ({ destination }) => <Party party={destination} /> },
  {
    header: 'Status',
    render: (transaction) => (
      <Badge tone={transaction.status === 'FAILED' ? 'negative' : 'positive'}>
        {failureReason(transaction) ?? transactionStatusLabels[transaction.status]}
      </Badge>
    ),
  },
  { header: 'Amount', align: 'end', render: ({ amount, currency }) => formatMoney(amount, currency) },
];

export function AdminTransactionTable({ transactions }: { transactions: Transaction[] }) {
  return <DataTable caption="Transactions" columns={columns} rows={transactions} rowKey={({ id }) => id} />;
}
