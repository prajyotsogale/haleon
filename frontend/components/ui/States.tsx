import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { getErrorMessage } from '@/services/api-error';
import { Button } from './Button';
import styles from './States.module.scss';

function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" className={styles.skeleton}>
      <span className="visuallyHidden">Loading</span>
      {Array.from({ length: rows }, (_, index) => (
        <span key={index} aria-hidden className={styles.bone} />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
}

export function EmptyState({ title, children }: EmptyStateProps) {
  return (
    <div className={styles.message}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className={styles.message}>
      <h3>This could not be loaded</h3>
      <p>{getErrorMessage(error)}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  skeletonRows?: number;
  children: (data: T) => ReactNode;
}

export function QueryState<T>({ query, skeletonRows, children }: QueryStateProps<T>) {
  if (query.data !== undefined) {
    return children(query.data);
  }
  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  }
  return <Skeleton rows={skeletonRows} />;
}
