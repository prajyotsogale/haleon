import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { transactionService } from '@/services/transactions';
import type { TransactionFilter, TransferRequest } from '@/types/transaction';
import { balanceKeys, queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

export function useTransactions(filter: TransactionFilter) {
  return useQuery({
    queryKey: [...queryKeys.transactions, filter],
    queryFn: () => transactionService.search(filter),
    placeholderData: keepPreviousData,
  });
}

interface TransferVariables {
  request: TransferRequest;
  idempotencyKey: string;
}

export function useTransfer() {
  return useInvalidatingMutation(
    ({ request, idempotencyKey }: TransferVariables) => transactionService.transfer(request, idempotencyKey),
    balanceKeys,
  );
}
