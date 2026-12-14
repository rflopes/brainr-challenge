import type { SubmissionError } from '@/sdui/submission/errorFormats';

interface FieldErrorProps {
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export function fieldErrorId(formId: string, field: string): string {
  return `${formId}-${field}`;
}

export function fieldErrorProps(errors: SubmissionError, formId: string, field: string): FieldErrorProps {
  const invalid = Boolean(errors.fieldErrors[field]?.length);
  return { 'aria-invalid': invalid, 'aria-describedby': invalid ? fieldErrorId(formId, field) : undefined };
}
