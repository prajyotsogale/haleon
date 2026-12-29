import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminService, type CashOperation } from '@/services/admin';
import { userService } from '@/services/users';
import type { AccountFilter, AccountStatusChange } from '@/types/account';
import type { AuditFilter } from '@/types/admin';
import type { RoleName } from '@/types/api';
import type { CashRequest, TransactionFilter } from '@/types/transaction';
import type { UserFilter } from '@/types/user';
import { queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

const userKeys = [queryKeys.users, queryKeys.admin];

export function useAdminOverview() {
  return useQuery({ queryKey: [...queryKeys.admin, 'overview'], queryFn: adminService.getOverview });
}

export function useAdminAccounts(filter: AccountFilter) {
  return useQuery({
    queryKey: [...queryKeys.admin, 'accounts', filter],
    queryFn: () => adminService.searchAccounts(filter),
    placeholderData: keepPreviousData,
  });
}

export function useAdminTransactions(filter: TransactionFilter) {
  return useQuery({
    queryKey: [...queryKeys.admin, 'transactions', filter],
    queryFn: () => adminService.searchTransactions(filter),
    placeholderData: keepPreviousData,
  });
}

export function useAuditLogs(filter: AuditFilter) {
  return useQuery({
    queryKey: [...queryKeys.admin, 'audit', filter],
    queryFn: () => adminService.searchAuditLogs(filter),
    placeholderData: keepPreviousData,
  });
}

export function useUsers(filter: UserFilter) {
  return useQuery({
    queryKey: [...queryKeys.users, filter],
    queryFn: () => userService.search(filter),
    placeholderData: keepPreviousData,
  });
}

export function useSetAccountStatus(id: number) {
  return useInvalidatingMutation(
    (change: AccountStatusChange) => adminService.setAccountStatus(id, change),
    [queryKeys.admin],
  );
}

interface CashVariables {
  operation: CashOperation;
  request: CashRequest;
  idempotencyKey: string;
}

export function usePostCash(accountId: number) {
  return useInvalidatingMutation(
    ({ operation, request, idempotencyKey }: CashVariables) =>
      adminService.postCash(accountId, operation, request, idempotencyKey),
    [queryKeys.admin],
  );
}

export function useCreateUser() {
  return useInvalidatingMutation(userService.create, userKeys);
}

export function useSetUserEnabled(id: number) {
  return useInvalidatingMutation((enabled: boolean) => userService.setEnabled(id, enabled), userKeys);
}

export function useSetUserRoles(id: number) {
  return useInvalidatingMutation((roles: RoleName[]) => userService.setRoles(id, roles), userKeys);
}
