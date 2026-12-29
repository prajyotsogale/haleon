import { z } from 'zod';
import { goalIcons } from '@/data';
import { isValidAmount } from '@/lib/money';
import type { Goal, GoalIcon, GoalRequest } from '@/types/banking';

const icons = Object.keys(goalIcons) as [GoalIcon, ...GoalIcon[]];

export const goalSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a name').max(60, 'Use 60 characters or fewer'),
    icon: z.enum(icons),
    accountId: z.string().min(1, 'Choose an account'),
    targetAmount: z.string().trim().refine(isValidAmount, 'Enter an amount such as 50000'),
    savedAmount: z
      .string()
      .trim()
      .refine((value) => Number(value) === 0 || isValidAmount(value), 'Enter an amount such as 1500'),
    targetDate: z.string(),
  })
  .refine((goal) => Number(goal.savedAmount) <= Number(goal.targetAmount), {
    path: ['savedAmount'],
    message: 'This cannot be more than the target',
  });

export type GoalValues = z.infer<typeof goalSchema>;

export function toGoalValues(goal: Goal | undefined, defaultAccountId: number | undefined): GoalValues {
  return {
    name: goal?.name ?? '',
    icon: goal?.icon ?? 'SAVINGS',
    accountId: String(goal?.accountId ?? defaultAccountId ?? ''),
    targetAmount: goal ? String(goal.targetAmount) : '',
    savedAmount: String(goal?.savedAmount ?? 0),
    targetDate: goal?.targetDate ?? '',
  };
}

export function toGoalRequest(values: GoalValues): GoalRequest {
  return {
    ...values,
    accountId: Number(values.accountId),
    savedAmount: values.savedAmount || '0',
    targetDate: values.targetDate || undefined,
  };
}
