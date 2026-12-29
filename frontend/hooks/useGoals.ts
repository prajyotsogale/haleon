import { useQuery } from '@tanstack/react-query';
import { goalService } from '@/services/banking';
import type { GoalRequest } from '@/types/banking';
import { queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

const affectedKeys = [queryKeys.goals];

export function useGoals() {
  return useQuery({ queryKey: queryKeys.goals, queryFn: goalService.list });
}

export function useSaveGoal(id?: number) {
  return useInvalidatingMutation(
    (goal: GoalRequest) => (id === undefined ? goalService.create(goal) : goalService.update(id, goal)),
    affectedKeys,
  );
}

export function useRemoveGoal() {
  return useInvalidatingMutation(goalService.remove, affectedKeys);
}
