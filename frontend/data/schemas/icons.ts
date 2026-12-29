import { z } from 'zod';

/** Content refers to icons by name so that it stays serialisable; `components/ui/Icon` renders them. */
export const iconNameSchema = z.enum([
  'accounts',
  'activity',
  'audit',
  'beneficiaries',
  'cash',
  'dashboard',
  'device',
  'education',
  'entertainment',
  'food',
  'general',
  'health',
  'help',
  'home',
  'laptop',
  'notifications',
  'profile',
  'salary',
  'savings',
  'shopping',
  'statements',
  'transactions',
  'transfers',
  'transport',
  'travel',
  'users',
  'utilities',
  'vehicle',
]);

export type IconName = z.infer<typeof iconNameSchema>;
