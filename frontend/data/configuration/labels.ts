import type { AccountStatus, AccountType } from '@/types/account';
import type { AuditAction } from '@/types/admin';
import type { RoleName } from '@/types/api';
import type {
  FailureCode,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from '@/types/transaction';

export const accountTypeLabels: Record<AccountType, string> = {
  SAVINGS: 'Savings account',
  CURRENT: 'Current account',
};

export const accountStatusLabels: Record<AccountStatus, string> = {
  ACTIVE: 'Active',
  FROZEN: 'Frozen',
  CLOSED: 'Closed',
};

export const transactionTypeLabels: Record<TransactionType, string> = {
  DEPOSIT: 'Cash deposit',
  WITHDRAWAL: 'Cash withdrawal',
  TRANSFER: 'Transfer',
};

export const transactionStatusLabels: Record<TransactionStatus, string> = {
  COMPLETED: 'Completed',
  FAILED: 'Failed',
};

export const directionLabels: Record<TransactionDirection, string> = {
  CREDIT: 'Money in',
  DEBIT: 'Money out',
  INTERNAL: 'Between own accounts',
};

export const failureLabels: Record<FailureCode, string> = {
  INSUFFICIENT_FUNDS: 'Not enough funds',
  SOURCE_ACCOUNT_RESTRICTED: 'Sending account restricted',
  DESTINATION_ACCOUNT_RESTRICTED: 'Receiving account restricted',
};

export const roleLabels: Record<RoleName, string> = {
  ROLE_CUSTOMER: 'Customer',
  ROLE_EMPLOYEE: 'Employee',
  ROLE_ADMIN: 'Administrator',
};

export const auditActionLabels: Record<AuditAction, string> = {
  LOGIN: 'Sign-in',
  LOGOUT: 'Sign-out',
  REGISTER: 'Registration',
  PASSWORD_CHANGED: 'Password changed',
  REFRESH_TOKEN_REUSED: 'Session token reused',
  PROFILE_UPDATED: 'Profile updated',
  USER_CREATED: 'User created',
  USER_UPDATED: 'User updated',
  USER_STATUS_CHANGED: 'User status changed',
  USER_ROLES_CHANGED: 'User roles changed',
  ACCOUNT_OPENED: 'Account opened',
  ACCOUNT_STATUS_CHANGED: 'Account status changed',
  BENEFICIARY_ADDED: 'Beneficiary added',
  BENEFICIARY_REMOVED: 'Beneficiary removed',
  DEPOSIT: 'Cash deposit',
  WITHDRAWAL: 'Cash withdrawal',
  TRANSFER: 'Transfer',
};
