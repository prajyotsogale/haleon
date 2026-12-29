import { useState } from 'react';
import { appConfig } from '@/data';
import type { PageParams } from '@/types/api';

/** Changing any filter returns to the first page. */
export function useFilter<Filter extends PageParams>(initial: Filter) {
  const [filter, setFilter] = useState<Filter>({ size: appConfig.pageSize, page: 0, ...initial });
  return {
    filter,
    update: (changes: Partial<Filter>) => setFilter((current) => ({ ...current, page: 0, ...changes })),
    setPage: (page: number) => setFilter((current) => ({ ...current, page })),
  };
}
