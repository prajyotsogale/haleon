import { useQuery } from '@tanstack/react-query';
import { accountService } from '@/services/accounts';
import type { StatementPeriod } from '@/types/transaction';
import { queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

export function useAccounts() {
  return useQuery({ queryKey: queryKeys.accounts, queryFn: accountService.list });
}

export function useAccount(id: number) {
  return useQuery({ queryKey: [...queryKeys.accounts, id], queryFn: () => accountService.get(id) });
}

export function useOpenAccount() {
  return useInvalidatingMutation(accountService.open, [queryKeys.accounts, queryKeys.notifications]);
}

export function useRenameAccount(id: number) {
  return useInvalidatingMutation((nickname: string) => accountService.rename(id, nickname), [queryKeys.accounts]);
}

export function useStatement(period: StatementPeriod | null) {
  return useQuery({
    queryKey: [...queryKeys.statements, period],
    queryFn: () => accountService.getStatement(period!),
    enabled: period !== null,
  });
}
