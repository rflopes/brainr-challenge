import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { FieldValues, UseFormSetError } from "react-hook-form";

import { setSubmissionError } from "@/sdui/submission/formSubmissionErrors";
import { SubmissionError } from "@/sdui/submission/submissionError";
import {
  type SubmissionTarget,
  submitRecordForm,
} from "@/sdui/submission/submitRecordForm";

function useUnmountSignal(): () => AbortSignal | undefined {
  const controller = useRef<AbortController>(null);

  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    return () => current.abort();
  }, []);

  return () => controller.current?.signal;
}

export function useSubmission(
  target: SubmissionTarget,
  fieldNames: readonly string[],
  setError: UseFormSetError<FieldValues>,
) {
  const unmountSignal = useUnmountSignal();
  const mutation = useMutation({
    mutationFn: (values: FieldValues) =>
      submitRecordForm(target, values, fieldNames, unmountSignal()),
  });

  function onSubmit(values: FieldValues) {
    mutation.mutate(values, {
      onError: (error) => {
        if (error instanceof SubmissionError) {
          setSubmissionError(setError, error, fieldNames);
        } else {
          console.error("[submission]", error);
        }
      },
    });
  }

  return {
    saved: mutation.isSuccess,
    submitting: mutation.isPending,
    onSubmit,
    onInvalid: mutation.reset,
  };
}
