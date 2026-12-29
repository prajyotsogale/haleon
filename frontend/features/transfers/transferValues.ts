import { z } from 'zod';
import { transferCategories } from '@/data';
import { isValidAmount } from '@/lib/money';
import type { TransferRequest } from '@/types/transaction';

export const transferSchema = z
  .object({
    sourceAccountId: z.string().min(1, 'Choose an account to send from'),
    destination: z.string().min(1, 'Choose who to pay'),
    amount: z.string().trim().refine(isValidAmount, 'Enter an amount such as 250 or 250.50'),
    category: z.enum(transferCategories),
    description: z.string().trim().max(140, 'Use 140 characters or fewer'),
  })
  .refine((values) => values.destination !== accountDestination(values.sourceAccountId), {
    path: ['destination'],
    message: 'Choose a different account',
  });

export type TransferValues = z.infer<typeof transferSchema>;

export const emptyTransfer: TransferValues = {
  sourceAccountId: '',
  destination: '',
  amount: '',
  category: 'GENERAL',
  description: '',
};

export function accountDestination(id: string | number): string {
  return `account:${id}`;
}

export function beneficiaryDestination(id: string | number): string {
  return `beneficiary:${id}`;
}

export function toTransferRequest(values: TransferValues): TransferRequest {
  const [kind, id] = values.destination.split(':');
  return {
    sourceAccountId: Number(values.sourceAccountId),
    ...(kind === 'account' ? { destinationAccountId: Number(id) } : { beneficiaryId: Number(id) }),
    amount: values.amount,
    category: values.category,
    description: values.description || undefined,
  };
}
