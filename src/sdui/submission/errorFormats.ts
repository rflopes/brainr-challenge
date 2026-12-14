import { isRecord } from '@/utils/isRecord';
import { ownValue } from '@/utils/ownValue';

export interface SubmissionError {
  fieldErrors: Record<string, string[]>;
  generalErrors: string[];
}

export interface RefusedResponse {
  status: number;
  body: unknown;
}

export const GENERIC_SUBMISSION_ERROR =
  'The submission could not be saved. Please try again.';

interface ErrorEntry {
  field: string | null;
  message: string;
}

type ErrorFormatReader = (response: RefusedResponse) => ErrorEntry[] | null;

const readErrorList: ErrorFormatReader = ({ body }) => {
  if (!isRecord(body) || !Array.isArray(body.errors)) return null;
  const entries: ErrorEntry[] = [];
  for (const error of body.errors) {
    if (!isRecord(error) || typeof error.message !== 'string') return null;
    if (error.field !== null && typeof error.field !== 'string') return null;
    entries.push({ field: error.field, message: error.message });
  }
  return entries.length > 0 ? entries : null;
};

const readFieldMap: ErrorFormatReader = ({ status, body }) => {
  if (!isRecord(body)) return null;
  if (body.fieldErrors === undefined) {
    return status === 409 && typeof body.message === 'string'
      ? [{ field: null, message: body.message }]
      : null;
  }
  if (!isRecord(body.fieldErrors)) return null;
  const entries: ErrorEntry[] = [];
  for (const [field, message] of Object.entries(body.fieldErrors)) {
    if (typeof message !== 'string') return null;
    entries.push({ field, message });
  }
  return entries.length > 0 ? entries : null;
};

export const ERROR_FORMATS = ['error-list', 'field-map'] as const;

export type ErrorFormat = (typeof ERROR_FORMATS)[number];

const readers: Record<ErrorFormat, ErrorFormatReader> = {
  'error-list': readErrorList,
  'field-map': readFieldMap,
};

export function emptySubmissionError(): SubmissionError {
  return { fieldErrors: {}, generalErrors: [] };
}

export function genericSubmissionError(): SubmissionError {
  return { fieldErrors: {}, generalErrors: [GENERIC_SUBMISSION_ERROR] };
}

export function toSubmissionError(
  format: string,
  response: RefusedResponse,
  fieldNames: readonly string[],
): SubmissionError {
  const read = ownValue<ErrorFormatReader>(readers, format);
  if (!read || response.status >= 500) return genericSubmissionError();

  const entries = read(response);
  if (!entries) return genericSubmissionError();

  const result = { ...emptySubmissionError() };
  for (const { field, message } of entries) {
    if (field !== null && fieldNames.includes(field)) {
      (result.fieldErrors[field] ??= []).push(message);
    } else {
      result.generalErrors.push(message);
    }
  }
  return result;
}
