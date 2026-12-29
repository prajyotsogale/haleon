'use client';

import type { DashboardContent } from '@/data';
import { BalancePanel } from './BalancePanel';
import { BreakdownPanel } from './BreakdownPanel';
import { CashFlowPanel } from './CashFlowPanel';
import styles from './Dashboard.module.scss';
import { GoalsPanel } from './GoalsPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { RecentTransactionsPanel } from './RecentTransactionsPanel';
import { TrendsPanel } from './TrendsPanel';

export function Dashboard({ content }: { content: DashboardContent }) {
  return (
    <>
      <h1 className="visuallyHidden">Dashboard</h1>
      <div className={styles.grid}>
        <RecentTransactionsPanel content={content} className={styles.recent} />
        <BalancePanel content={content} className={styles.balance} />
        <GoalsPanel content={content} className={styles.goals} />
        <div className={styles.cashFlow}>
          <CashFlowPanel flow="income" title={content.income} />
          <CashFlowPanel flow="spending" title={content.spending} />
        </div>
        <BreakdownPanel content={content} className={styles.breakdown} />
        <div className={styles.side}>
          <QuickTransferPanel content={content} className={styles.transfer} />
          <TrendsPanel content={content} className={styles.trends} />
        </div>
      </div>
    </>
  );
}
