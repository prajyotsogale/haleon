import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/banking';
import { queryKeys } from './queryKeys';

export function useCashFlow() {
  return useQuery({ queryKey: queryKeys.cashFlow, queryFn: () => analyticsService.getCashFlow() });
}
