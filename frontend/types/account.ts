import type { PageParams } from './api';

export type AccountType = 'SAVINGS' | 'CURRENT';
export type AccountStatus = 'ACTIVE' | 'FROZEN' | 'CLOSED';

export interface Account {
  id: number;
  accountNumber: string;
  accountType: AccountType;
  status: AccountStatus;
  nickname: string | null;
  balance: number;
  currency: string;
  ownerName: string;
  openedAt: string;
}

export interface NewAccount {
  accountType: AccountType;
  nickname?: string;
}

export interface AccountFilter extends PageParams {
  search?: string;
  accountType?: AccountType;
  status?: AccountStatus;
  ownerId?: number;
}

export interface AccountStatusChange {
  status: AccountStatus;
  reason: string;
}
