'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, QueryState } from '@/components/ui/States';
import type { PageIntro } from '@/data';
import { useAccounts } from '@/hooks/useAccounts';
import { AccountCard } from './AccountCard';
import styles from './AccountsPage.module.scss';
import { OpenAccountDialog } from './OpenAccountDialog';

export function AccountsPage({ intro }: { intro: PageIntro }) {
  const accounts = useAccounts();
  const [opening, setOpening] = useState(false);

  return (
    <>
      <PageHeader intro={intro} actions={<Button onClick={() => setOpening(true)}>Open an account</Button>} />
      <Card>
        <QueryState query={accounts}>
          {(rows) =>
            rows.length === 0 ? (
              <EmptyState title="You do not have an account yet">
                <p>Open a savings or current account to get started.</p>
              </EmptyState>
            ) : (
              <div className={styles.grid}>
                {rows.map((account) => (
                  <AccountCard key={account.id} account={account} />
                ))}
              </div>
            )
          }
        </QueryState>
      </Card>
      {opening && <OpenAccountDialog onClose={() => setOpening(false)} />}
    </>
  );
}
