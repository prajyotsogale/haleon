import type { Account } from './account';
import type { PageParams } from './api';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
export type TransactionStatus = 'COMPLETED' | 'FAILED';
export type TransactionDirection = 'CREDIT' | 'DEBIT' | 'INTERNAL';
export type TransactionCategory =
  | 'FOOD'
  | 'TRANSPORT'
  | 'TRAVEL'
  | 'HEALTH'
  | 'SHOPPING'
  | 'HOUSING'
  | 'UTILITIES'
  | 'ENTERTAINMENT'
  | 'SALARY'
  | 'SAVINGS'
  | 'CASH'
  | 'GENERAL';
export type FailureCode =
  | 'INSUFFICIENT_FUNDS'
  | 'SOURCE_ACCOUNT_RESTRICTED'
  | 'DESTINATION_ACCOUNT_RESTRICTED';

export interface TransactionParty {
  accountId: number | null;
  name: string;
  accountNumber: string;
}

export interface Transaction {
  id: number;
  reference: string;
  type: TransactionType;
  status: TransactionStatus;
  category: TransactionCategory;
  amount: number;
  currency: string;
  direction: TransactionDirection;
  description: string | null;
  source: TransactionParty | null;
  destination: TransactionParty | null;
  balanceAfter: number | null;
  failureCode: FailureCode | null;
  createdAt: string;
}

export interface TransactionFilter extends PageParams {
  accountId?: number;
  type?: TransactionType;
  status?: TransactionStatus;
  category?: TransactionCategory;
  direction?: TransactionDirection;
  search?: string;
  from?: string;
  to?: string;
}

/** Amounts are sent as the decimal string the customer entered so that no precision is lost. */
export interface TransferRequest {
  sourceAccountId: number;
  destinationAccountId?: number;
  beneficiaryId?: number;
  amount: string;
  category?: TransactionCategory;
  description?: string;
}

export interface CashRequest {
  amount: string;
  category?: TransactionCategory;
  description?: string;
}

export interface Statement {
  account: Account;
  from: string;
  to: string;
  openingBalance: number;
  closingBalance: number;
  totalCredits: number;
  totalDebits: number;
  entries: Transaction[];
}

export interface StatementPeriod {
  accountId: number;
  from: string;
  to: string;
}
