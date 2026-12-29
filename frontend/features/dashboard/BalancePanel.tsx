import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/States';
import type { DashboardContent } from '@/data';
import { useAccounts } from '@/hooks/useAccounts';
import { formatMoney } from '@/lib/format';
import { sumAmounts } from '@/lib/money';
import { AccountCard } from '../accounts/AccountCard';
import { OpenAccountDialog } from '../accounts/OpenAccountDialog';
import styles from './BalancePanel.module.scss';

const DEFAULT_CURRENCY = 'INR';

export function BalancePanel({ content, className }: { content: DashboardContent; className?: string }) {
  const accounts = useAccounts();
  const [opening, setOpening] = useState(false);
  const currency = accounts.data?.[0]?.currency ?? DEFAULT_CURRENCY;

  return (
    <Card
      title={content.balance}
      className={className}
      action={
        <span className={styles.currency}>
          <span aria-hidden className={styles.flag} />
          {currency}
        </span>
      }
    >
      <QueryState query={accounts}>
        {(rows) => {
          const open = rows.filter(({ status }) => status !== 'CLOSED');
          return (
            <>
              <p className={styles.total}>{formatMoney(sumAmounts(open.map(({ balance }) => balance)), currency)}</p>
              <div className={styles.accounts}>
                {open.map((account) => (
                  <AccountCard key={account.id} account={account} />
                ))}
                <button type="button" className={styles.add} onClick={() => setOpening(true)}>
                  <Plus aria-hidden width="1.6rem" height="1.6rem" strokeWidth={1.75} />
                  {content.addAccount}
                </button>
              </div>
            </>
          );
        }}
      </QueryState>
      {opening && <OpenAccountDialog onClose={() => setOpening(false)} />}
    </Card>
  );
}
