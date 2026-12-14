import { apiClient, type SendMethod } from "@/api/apiClient";
import { HttpError } from "@/api/errors";
import {
  type ErrorFormat,
  genericSubmissionError,
  toSubmissionError,
} from "@/sdui/submission/errorFormats";

export interface SubmissionTarget {
  endpoint: string;
  method: SendMethod;
  errorFormat: ErrorFormat;
}

export async function submitRecordForm(
  target: SubmissionTarget,
  values: Record<string, unknown>,
  fieldNames: readonly string[],
  signal?: AbortSignal,
): Promise<void> {
  try {
    await apiClient.send(target.method, target.endpoint, values, signal);
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    if (error instanceof HttpError) {
      throw toSubmissionError(target.errorFormat, error, fieldNames);
    }
    if (!(error instanceof TypeError)) {
      console.error("[submission]", error);
    }
    throw genericSubmissionError();
  }
}
