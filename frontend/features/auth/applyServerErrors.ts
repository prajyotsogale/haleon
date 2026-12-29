import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toApiError } from '@/services/api-error';

/** Shows server-side validation next to the matching inputs and everything else above the form. */
export function applyServerErrors<Values extends FieldValues>(
  error: unknown,
  fields: readonly string[],
  setError: UseFormSetError<Values>,
) {
  const { message, fieldErrors } = toApiError(error);
  const known = fieldErrors.filter(({ field }) => fields.includes(field));
  for (const violation of known) {
    setError(violation.field as Path<Values>, { message: violation.message });
  }
  if (known.length === 0) {
    setError('root', { message });
  }
}
