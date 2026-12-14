import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo } from "react";
import { type FieldValues, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import type { PreparedField } from "@/sdui/fields/fieldType";
import { FieldShell } from "@/sdui/recordForm/FieldShell";
import { generalErrorMessages } from "@/sdui/submission/formSubmissionErrors";
import { GeneralErrors } from "@/sdui/submission/GeneralErrors";
import type { SubmissionTarget } from "@/sdui/submission/submitRecordForm";
import { useSubmission } from "@/sdui/submission/useSubmission";
import { resolveValue } from "@/sdui/tokens/valueTokens";

interface RecordFormProps {
  submit: SubmissionTarget;
  fields: PreparedField[];
}

export function RecordForm({ submit, fields }: RecordFormProps) {
  const formId = useId();
  const fieldNames = useMemo(
    () => fields.map((field) => field.definition.name),
    [fields],
  );
  const schema = useMemo(
    () =>
      z.object(
        Object.fromEntries(
          fields.map((field) => [field.definition.name, field.valueSchema]),
        ),
      ),
    [fields],
  );
  const form = useForm<FieldValues>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(
      fields.map((field) => [
        field.definition.name,
        resolveValue(field.definition.defaultValue),
      ]),
    ),
  });
  const { saved, submitting, onSubmit, onInvalid } = useSubmission(
    submit,
    fieldNames,
    form.setError,
  );
  const { errors } = form.formState;

  return (
    <FormProvider {...form}>
      <form
        className="card"
        noValidate
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      >
        <GeneralErrors messages={generalErrorMessages(errors)} />

        {fields.map((field) => (
          <FieldShell
            key={field.definition.name}
            field={field}
            formId={formId}
          />
        ))}

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save"}
        </button>

        {saved && (
          <p role="status" className="message">
            Saved
          </p>
        )}
      </form>
    </FormProvider>
  );
}
