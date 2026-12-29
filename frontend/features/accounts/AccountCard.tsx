import { Nfc } from 'lucide-react';
import Link from 'next/link';
import { LogoMark } from '@/components/ui/Logo';
import { accountStatusLabels, accountTypeLabels } from '@/data';
import { classNames } from '@/lib/classNames';
import { formatMoney, maskAccountNumber } from '@/lib/format';
import type { Account } from '@/types/account';
import styles from './AccountCard.module.scss';

export function AccountCard({ account }: { account: Account }) {
  const { id, accountNumber, accountType, balance, currency, nickname, status } = account;
  return (
    <Link href={`/accounts/${id}`} className={classNames(styles.card, accountType === 'CURRENT' && styles.dark)}>
      <span className={styles.row}>
        <span className={styles.balance}>{formatMoney(balance, currency)}</span>
        <Nfc aria-hidden width="1.6rem" height="1.6rem" strokeWidth={1.5} />
      </span>
      <span className={styles.row}>
        <span>
          <span className={styles.type}>
            {nickname ?? accountTypeLabels[accountType]}
            {status !== 'ACTIVE' && ` · ${accountStatusLabels[status]}`}
          </span>
          <span className={styles.number}>{maskAccountNumber(accountNumber)}</span>
        </span>
        <LogoMark size="2rem" />
      </span>
    </Link>
  );
}
