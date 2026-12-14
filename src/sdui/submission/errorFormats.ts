import { z } from "zod";

import { SubmissionError } from "@/sdui/submission/submissionError";

interface RefusedResponse {
  status: number;
  body: unknown;
}

interface ErrorEntry {
  field: string | null;
  message: string;
}

type ErrorFormatReader = (response: RefusedResponse) => ErrorEntry[];

export const ERROR_FORMATS = ["error-list", "field-map"] as const;

export type ErrorFormat = (typeof ERROR_FORMATS)[number];

export const GENERIC_SUBMISSION_ERROR =
  "The submission could not be saved. Please try again.";

const errorListSchema = z.object({
  errors: z
    .array(z.object({ field: z.string().nullable(), message: z.string() }))
    .min(1),
});

const fieldMapSchema = z.object({
  fieldErrors: z.record(z.string(), z.string()),
});

const conflictSchema = z.object({ message: z.string() });

const readErrorList: ErrorFormatReader = ({ body }) => {
  const parsed = errorListSchema.safeParse(body);

  return parsed.success
    ? parsed.data.errors.map(({ field, message }) => ({ field, message }))
    : [];
};

const readFieldMap: ErrorFormatReader = ({ status, body }) => {
  const fieldMap = fieldMapSchema.safeParse(body);
  if (fieldMap.success) {
    return Object.entries(fieldMap.data.fieldErrors).map(
      ([field, message]) => ({ field, message }),
    );
  }

  const conflict = conflictSchema.safeParse(body);

  return status === 409 && conflict.success
    ? [{ field: null, message: conflict.data.message }]
    : [];
};

const readers: Record<ErrorFormat, ErrorFormatReader> = {
  "error-list": readErrorList,
  "field-map": readFieldMap,
};

export function genericSubmissionError(): SubmissionError {
  return new SubmissionError({}, [GENERIC_SUBMISSION_ERROR]);
}

export function toSubmissionError(
  format: ErrorFormat,
  response: RefusedResponse,
  fieldNames: readonly string[],
): SubmissionError {
  if (response.status >= 500) {
    return genericSubmissionError();
  }

  const entries = readers[format](response);
  if (entries.length === 0) {
    return genericSubmissionError();
  }

  const fieldErrors: Record<string, string[]> = {};
  const generalErrors: string[] = [];
  for (const { field, message } of entries) {
    if (field !== null && fieldNames.includes(field)) {
      fieldErrors[field] = [...(fieldErrors[field] ?? []), message];
    } else {
      generalErrors.push(message);
    }
  }
  return new SubmissionError(fieldErrors, generalErrors);
}
