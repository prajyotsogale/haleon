import type { Page } from '@/types/api';
import { Button } from './Button';
import styles from './Pagination.module.scss';

interface PaginationProps {
  page: Page<unknown>;
  onChange: (page: number) => void;
}

export function Pagination({ page: { page, totalPages, totalElements }, onChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }
  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      <p>
        Page {page + 1} of {totalPages} · {totalElements} results
      </p>
      <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <Button variant="secondary" size="sm" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
