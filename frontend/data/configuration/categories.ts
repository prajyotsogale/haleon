import type { TransactionCategory } from '@/types/transaction';
import type { IconName } from '../schemas/icons';

interface CategoryPresentation {
  label: string;
  icon: IconName;
  color: string;
}

export const categories: Record<TransactionCategory, CategoryPresentation> = {
  TRANSPORT: { label: 'Transport', icon: 'transport', color: 'var(--chart-teal)' },
  FOOD: { label: 'Food', icon: 'food', color: 'var(--chart-mint)' },
  TRAVEL: { label: 'Travel', icon: 'travel', color: 'var(--chart-violet)' },
  HEALTH: { label: 'Health', icon: 'health', color: 'var(--chart-yellow)' },
  SHOPPING: { label: 'Shopping', icon: 'shopping', color: 'var(--chart-coral)' },
  HOUSING: { label: 'Housing', icon: 'home', color: 'var(--chart-navy)' },
  UTILITIES: { label: 'Utilities', icon: 'utilities', color: 'var(--chart-blue)' },
  ENTERTAINMENT: { label: 'Entertainment', icon: 'entertainment', color: 'var(--chart-rose)' },
  SALARY: { label: 'Salary', icon: 'salary', color: 'var(--chart-teal)' },
  SAVINGS: { label: 'Savings', icon: 'savings', color: 'var(--chart-green)' },
  CASH: { label: 'Cash', icon: 'cash', color: 'var(--chart-sand)' },
  GENERAL: { label: 'General', icon: 'general', color: 'var(--chart-violet)' },
};

export const transferCategories: TransactionCategory[] = [
  'GENERAL',
  'FOOD',
  'TRANSPORT',
  'TRAVEL',
  'HEALTH',
  'SHOPPING',
  'HOUSING',
  'UTILITIES',
  'ENTERTAINMENT',
  'SAVINGS',
];
