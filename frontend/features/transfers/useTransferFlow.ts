import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { useIdempotencyKey } from '@/hooks/useIdempotencyKey';
import { useTransfer } from '@/hooks/useTransactions';
import { formatMoney } from '@/lib/format';
import { toApiError } from '@/services/api-error';
import type { Transaction } from '@/types/transaction';
import { toTransferRequest, type TransferValues } from './transferValues';

export function useTransferFlow(onCompleted: (transaction: Transaction) => void) {
  const [reviewing, setReviewing] = useState<TransferValues | null>(null);
  const [lastAttempt, setLastAttempt] = useState<string | null>(null);
  const { key, renew, renewAfterFailure } = useIdempotencyKey();
  const { showSuccess, showError } = useToast();
  const transfer = useTransfer();

  function review(values: TransferValues) {
    if (lastAttempt !== null && lastAttempt !== JSON.stringify(values)) {
      renew();
    }
    transfer.reset();
    setReviewing(values);
  }

  function confirm() {
    if (!reviewing) {
      return;
    }
    setLastAttempt(JSON.stringify(reviewing));
    transfer.mutate(
      { request: toTransferRequest(reviewing), idempotencyKey: key },
      {
        onSuccess: (transaction) => {
          renew();
          setLastAttempt(null);
          setReviewing(null);
          showSuccess(`${formatMoney(transaction.amount, transaction.currency)} sent to ${transaction.destination?.name}`);
          onCompleted(transaction);
        },
        onError: (error) => {
          renewAfterFailure(error);
          if (toApiError(error).status !== null) {
            showError(error);
            setReviewing(null);
          }
        },
      },
    );
  }

  return {
    reviewing,
    review,
    confirm,
    cancel: () => setReviewing(null),
    pending: transfer.isPending,
    outcomeUnknown: transfer.isError && toApiError(transfer.error).status === null,
  };
}

export type TransferFlow = ReturnType<typeof useTransferFlow>;
