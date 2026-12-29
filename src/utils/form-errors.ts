import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getApiFieldErrors } from "./api-error";

/**
 * Puts the API `details` under the matching inputs and focuses the first one. `fields` follows the order on screen.
 * Returns false when no error belongs to a field, so the caller can show it some other way.
 */
export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
): boolean {
  const messages = getApiFieldErrors(error);
  const rejected = fields.filter((field) => messages[field]);
  rejected.forEach((field, index) => setError(field, { type: "server", message: messages[field] }, { shouldFocus: index === 0 }));
  return rejected.length > 0;
}
