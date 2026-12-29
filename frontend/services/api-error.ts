import { isAxiosError } from 'axios';
import type { ErrorBody, FieldViolation } from '@/types/api';

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';
const UNREACHABLE_MESSAGE = 'Haleon could not be reached. Check your connection and try again.';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly code: string,
    readonly fieldErrors: FieldViolation[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (!isAxiosError<Partial<ErrorBody>>(error)) {
    return new ApiError(FALLBACK_MESSAGE, null, 'UNKNOWN');
  }
  if (!error.response) {
    return new ApiError(UNREACHABLE_MESSAGE, null, 'UNREACHABLE');
  }
  const { status, data } = error.response;
  return new ApiError(data?.message ?? FALLBACK_MESSAGE, status, data?.code ?? 'UNKNOWN', data?.fieldErrors);
}

export function getErrorMessage(error: unknown): string {
  return toApiError(error).message;
}
