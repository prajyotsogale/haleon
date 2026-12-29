import type { GoalIcon } from '@/types/banking';
import type { IconName } from '../schemas/icons';

export const goalIcons: Record<GoalIcon, { label: string; icon: IconName }> = {
  DEVICE: { label: 'Device', icon: 'device' },
  HEALTH: { label: 'Health', icon: 'health' },
  LAPTOP: { label: 'Laptop', icon: 'laptop' },
  SHOPPING: { label: 'Shopping', icon: 'shopping' },
  TRAVEL: { label: 'Travel', icon: 'travel' },
  HOME: { label: 'Home', icon: 'home' },
  EDUCATION: { label: 'Education', icon: 'education' },
  VEHICLE: { label: 'Vehicle', icon: 'vehicle' },
  SAVINGS: { label: 'Savings', icon: 'savings' },
};

export const goalColors = [
  'var(--chart-teal)',
  'var(--chart-mint)',
  'var(--chart-violet)',
  'var(--chart-coral)',
  'var(--chart-yellow)',
];
