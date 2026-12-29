import type { Page } from '@/types/api';
import type { Transaction, TransactionFilter, TransferRequest } from '@/types/transaction';
import { http } from './http';

export const transactionService = {
  search: async (params: TransactionFilter) => (await http.get<Page<Transaction>>('/transactions', { params })).data,
  transfer: async (request: TransferRequest, idempotencyKey: string) =>
    (await http.post<Transaction>('/transfers', request, { headers: { 'Idempotency-Key': idempotencyKey } })).data,
};
