import { apiClient, HttpError } from '@/api/apiClient';
import { genericSubmissionError, toSubmissionError, type SubmissionError } from '@/sdui/submission/errorFormats';

type SubmissionMethod = 'POST';

const send: Record<SubmissionMethod, (path: string, body: unknown) => Promise<unknown>> = {
  POST: apiClient.post,
};

export interface SubmissionTarget {
  endpoint: string;
  method: SubmissionMethod;
  errorFormat: string;
}

interface SubmissionSaved {
  kind: 'saved';
}

interface SubmissionRefused {
  kind: 'refused';
  error: SubmissionError;
}

export type SubmissionOutcome = SubmissionSaved | SubmissionRefused;

export async function submitEntryForm(
  target: SubmissionTarget,
  values: Record<string, unknown>,
  fieldNames: readonly string[],
): Promise<SubmissionOutcome> {
  try {
    await send[target.method](target.endpoint, values);
    return { kind: 'saved' };
  } catch (error) {
    if (error instanceof HttpError) {
      return { kind: 'refused', error: toSubmissionError(target.errorFormat, error, fieldNames) };
    }
    return { kind: 'refused', error: genericSubmissionError() };
  }
}
