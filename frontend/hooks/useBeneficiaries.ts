import { useQuery } from '@tanstack/react-query';
import { beneficiaryService } from '@/services/banking';
import type { BeneficiaryDetails } from '@/types/banking';
import { queryKeys } from './queryKeys';
import { useInvalidatingMutation } from './useInvalidatingMutation';

const affectedKeys = [queryKeys.beneficiaries];

export function useBeneficiaries() {
  return useQuery({ queryKey: queryKeys.beneficiaries, queryFn: beneficiaryService.list });
}

export function useAddBeneficiary() {
  return useInvalidatingMutation(beneficiaryService.add, affectedKeys);
}

export function useUpdateBeneficiary(id: number) {
  return useInvalidatingMutation(
    (details: BeneficiaryDetails) => beneficiaryService.update(id, details),
    affectedKeys,
  );
}

export function useRemoveBeneficiary() {
  return useInvalidatingMutation(beneficiaryService.remove, affectedKeys);
}
