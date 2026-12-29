import type { Account, AccountFilter, AccountStatusChange } from '@/types/account';
import type { AdminOverview, AuditFilter, AuditLog } from '@/types/admin';
import type { Page } from '@/types/api';
import type { CashRequest, Transaction, TransactionFilter } from '@/types/transaction';
import { http } from './http';

export type CashOperation = 'deposits' | 'withdrawals';

export const adminService = {
  getOverview: async () => (await http.get<AdminOverview>('/admin/overview')).data,
  searchAccounts: async (params: AccountFilter) => (await http.get<Page<Account>>('/admin/accounts', { params })).data,
  setAccountStatus: async (id: number, change: AccountStatusChange) =>
    (await http.patch<Account>(`/admin/accounts/${id}/status`, change)).data,
  postCash: async (id: number, operation: CashOperation, request: CashRequest, idempotencyKey: string) =>
    (
      await http.post<Transaction>(`/admin/accounts/${id}/${operation}`, request, {
        headers: { 'Idempotency-Key': idempotencyKey },
      })
    ).data,
  searchTransactions: async (params: TransactionFilter) =>
    (await http.get<Page<Transaction>>('/admin/transactions', { params })).data,
  searchAuditLogs: async (params: AuditFilter) => (await http.get<Page<AuditLog>>('/admin/audit-logs', { params })).data,
};
