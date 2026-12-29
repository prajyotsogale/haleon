import type { PageParams } from './api';

export interface AdminOverview {
  customers: number;
  activeAccounts: number;
  frozenAccounts: number;
  totalDeposits: number;
  completedToday: number;
  failedToday: number;
  volumeToday: number;
  currency: string;
}

export const AUDIT_ACTIONS = [
  'LOGIN',
  'LOGOUT',
  'REGISTER',
  'PASSWORD_CHANGED',
  'REFRESH_TOKEN_REUSED',
  'PROFILE_UPDATED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_STATUS_CHANGED',
  'USER_ROLES_CHANGED',
  'ACCOUNT_OPENED',
  'ACCOUNT_STATUS_CHANGED',
  'BENEFICIARY_ADDED',
  'BENEFICIARY_REMOVED',
  'DEPOSIT',
  'WITHDRAWAL',
  'TRANSFER',
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];
export type AuditOutcome = 'SUCCESS' | 'FAILURE';

export interface AuditLog {
  id: number;
  actorId: number | null;
  actorEmail: string | null;
  action: AuditAction;
  outcome: AuditOutcome;
  entityType: string | null;
  entityId: string | null;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditFilter extends PageParams {
  action?: AuditAction;
  outcome?: AuditOutcome;
  search?: string;
  from?: string;
  to?: string;
}
