import type {
  FieldErrors,
  FieldValues,
  UseFormSetError,
} from "react-hook-form";

import type { SubmissionError } from "@/sdui/submission/submissionError";

const GENERAL_ERROR_KEY = "general";

export function setSubmissionError(
  setError: UseFormSetError<FieldValues>,
  { fieldErrors, generalErrors }: SubmissionError,
  fieldNames: readonly string[],
): void {
  const invalid = fieldNames.flatMap((name) => {
    const messages = fieldErrors[name];
    return messages ? [{ name, message: messages.join(" ") }] : [];
  });

  invalid.forEach(({ name, message }, index) => {
    setError(name, { type: "server", message }, { shouldFocus: index === 0 });
  });

  generalErrors.forEach((message, index) => {
    setError(`root.${GENERAL_ERROR_KEY}${index}`, { type: "server", message });
  });
}

export function generalErrorMessages(
  errors: FieldErrors<FieldValues>,
): string[] {
  return Object.entries(errors.root ?? {}).flatMap(([key, error]) =>
    key.startsWith(GENERAL_ERROR_KEY) &&
    typeof error === "object" &&
    error.message
      ? [error.message]
      : [],
  );
}
