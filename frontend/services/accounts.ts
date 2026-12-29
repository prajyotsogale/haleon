import type { Account, NewAccount } from '@/types/account';
import type { Statement, StatementPeriod } from '@/types/transaction';
import { http } from './http';

export const accountService = {
  list: async () => (await http.get<Account[]>('/accounts')).data,
  get: async (id: number) => (await http.get<Account>(`/accounts/${id}`)).data,
  open: async (account: NewAccount) => (await http.post<Account>('/accounts', account)).data,
  rename: async (id: number, nickname: string) => (await http.patch<Account>(`/accounts/${id}`, { nickname })).data,
  getStatement: async ({ accountId, from, to }: StatementPeriod) =>
    (await http.get<Statement>(`/accounts/${accountId}/statement`, { params: { from, to } })).data,
  downloadStatement: async ({ accountId, from, to }: StatementPeriod) =>
    (await http.get<Blob>(`/accounts/${accountId}/statement/csv`, { params: { from, to }, responseType: 'blob' })).data,
};
