import { useCallback, useState } from 'react';
import { toApiError } from '@/services/api-error';

/**
 * Holds the key for one payment attempt. The key is kept when the outcome is unknown, so a retry after a
 * timeout cannot pay twice, and replaced once the server has given a definite answer.
 */
export function useIdempotencyKey() {
  const [key, setKey] = useState(() => crypto.randomUUID());

  const renew = useCallback(() => setKey(crypto.randomUUID()), []);
  const renewAfterFailure = useCallback(
    (error: unknown) => {
      const { status } = toApiError(error);
      if (status !== null && status < 500) {
        renew();
      }
    },
    [renew],
  );

  return { key, renew, renewAfterFailure };
}
