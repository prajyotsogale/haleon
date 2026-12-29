import type { CategoryTotal, DayTotal } from '@/types/banking';
import type { TransactionCategory } from '@/types/transaction';

export function toRunningTotal(daily: DayTotal[]): DayTotal[] {
  let total = 0;
  return daily.map((day) => {
    total += day.total;
    return { date: day.date, total };
  });
}

export interface Slice {
  category: TransactionCategory | 'OTHER';
  total: number;
  share: number;
}

export function toSlices(categories: CategoryTotal[], total: number, limit: number): Slice[] {
  const present = categories.filter((category) => category.total > 0);
  const slices: Slice[] = present
    .slice(0, limit)
    .map((entry) => ({ category: entry.category, total: entry.total, share: entry.total / total }));
  const rest = present.slice(limit).reduce((sum, category) => sum + category.total, 0);
  return rest > 0 ? [...slices, { category: 'OTHER', total: rest, share: rest / total }] : slices;
}
