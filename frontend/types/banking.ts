import type { PageParams } from './api';
import type { TransactionCategory } from './transaction';

export interface Beneficiary {
  id: number;
  name: string;
  nickname: string | null;
  accountNumber: string;
  createdAt: string;
}

export interface BeneficiaryDetails {
  name: string;
  nickname?: string;
}

export interface NewBeneficiary extends BeneficiaryDetails {
  accountNumber: string;
}

export type GoalIcon =
  | 'DEVICE'
  | 'HEALTH'
  | 'LAPTOP'
  | 'SHOPPING'
  | 'TRAVEL'
  | 'HOME'
  | 'EDUCATION'
  | 'VEHICLE'
  | 'SAVINGS';

export interface Goal {
  id: number;
  name: string;
  icon: GoalIcon;
  accountId: number;
  targetAmount: number;
  savedAmount: number;
  currency: string;
  targetDate: string | null;
}

export interface GoalRequest {
  name: string;
  icon: GoalIcon;
  accountId: number;
  targetAmount: string;
  savedAmount: string;
  targetDate?: string;
}

export interface Notification {
  id: number;
  type: 'TRANSACTION' | 'ACCOUNT';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationFilter extends PageParams {
  unreadOnly?: boolean;
}

export interface CategoryTotal {
  category: TransactionCategory;
  total: number;
  previousTotal: number;
}

export interface DayTotal {
  date: string;
  total: number;
}

export interface CashFlow {
  total: number;
  previousTotal: number;
  daily: DayTotal[];
  categories: CategoryTotal[];
}

export interface CashFlowReport {
  month: string;
  currency: string;
  income: CashFlow;
  spending: CashFlow;
  history: { month: string; income: number; spending: number }[];
}
