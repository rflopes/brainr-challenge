import { apiClient, HttpError } from '@/api/apiClient';
import {
  genericSubmissionError,
  toSubmissionError,
  type ErrorFormat,
  type SubmissionError,
} from '@/sdui/submission/errorFormats';

interface SubmissionTarget {
  endpoint: string;
  method: 'POST';
  errorFormat: ErrorFormat;
}

type SubmissionOutcome = { kind: 'saved' } | { kind: 'refused'; error: SubmissionError } | { kind: 'cancelled' };

export async function submitEntryForm(
  target: SubmissionTarget,
  values: Record<string, unknown>,
  fieldNames: readonly string[],
  signal?: AbortSignal,
): Promise<SubmissionOutcome> {
  try {
    await apiClient.post(target.endpoint, values, signal);
    return { kind: 'saved' };
  } catch (error) {
    if (signal?.aborted) return { kind: 'cancelled' };
    if (error instanceof HttpError) {
      return { kind: 'refused', error: toSubmissionError(target.errorFormat, error, fieldNames) };
    }
    if (!(error instanceof TypeError)) console.error('[submission]', error);
    return { kind: 'refused', error: genericSubmissionError() };
  }
}
