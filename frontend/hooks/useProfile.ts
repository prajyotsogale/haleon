import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { userService } from '@/services/users';
import type { PageParams } from '@/types/api';
import { queryKeys } from './queryKeys';

export function useUpdateProfile() {
  return useMutation({ mutationFn: userService.updateProfile });
}

export function useChangePassword() {
  return useMutation({ mutationFn: userService.changePassword });
}

export function useLoginHistory(params: PageParams) {
  return useQuery({
    queryKey: [...queryKeys.loginHistory, params],
    queryFn: () => userService.getLoginHistory(params),
    placeholderData: keepPreviousData,
  });
}
