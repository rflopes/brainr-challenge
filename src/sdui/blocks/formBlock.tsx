import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { FormProvider, useForm, type FieldValues } from 'react-hook-form';
import { z } from 'zod';
import { apiPathSchema } from '@/api/apiPathSchema';
import { BlockError } from '@/sdui/blocks/BlockError';
import type { BlockType } from '@/sdui/blocks/blockType';
import type { Result } from '@/utils/result';
import { FieldShell } from '@/sdui/fields/FieldShell';
import type { PreparedField } from '@/sdui/fields/fieldType';
import { prepareField } from '@/sdui/fields/fieldTypes';
import { ERROR_FORMATS } from '@/sdui/submission/errorFormats';
import { generalErrorMessages, setSubmissionError } from '@/sdui/submission/formSubmissionErrors';
import { GeneralErrors } from '@/sdui/submission/GeneralErrors';
import { submitEntryForm } from '@/sdui/submission/submitEntryForm';
import { resolveValue } from '@/sdui/tokens/valueTokens';

const propsSchema = z.strictObject({
  type: z.literal('form'),
  submit: z.strictObject({
    endpoint: apiPathSchema,
    method: z.literal('POST'),
    errorFormat: z.enum(ERROR_FORMATS),
  }),
  fields: z.array(z.unknown()).min(1),
});

type FormBlockProps = z.infer<typeof propsSchema>;

interface EntryFormProps {
  submit: FormBlockProps['submit'];
  fields: PreparedField[];
}

function EntryForm({ submit, fields }: EntryFormProps) {
  const formId = useId();
  const fieldNames = useMemo(() => fields.map((field) => field.definition.name), [fields]);
  const schema = useMemo(
    () => z.object(Object.fromEntries(fields.map((field) => [field.definition.name, field.valueSchema]))),
    [fields],
  );
  const form = useForm<FieldValues>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(
      fields.map((field) => [field.definition.name, resolveValue(field.definition.defaultValue)]),
    ),
  });
  const [saved, setSaved] = useState(false);
  const unmount = useRef<AbortController>(null);

  useEffect(() => {
    const controller = new AbortController();
    unmount.current = controller;
    return () => controller.abort();
  }, []);

  async function onSubmit(values: FieldValues) {
    setSaved(false);
    const outcome = await submitEntryForm(submit, values, fieldNames, unmount.current?.signal);
    if (outcome.kind === 'saved') setSaved(true);
    if (outcome.kind === 'refused') setSubmissionError(form.setError, outcome.error, fieldNames);
  }

  function onInvalid() {
    setSaved(false);
  }

  const { isSubmitting, errors } = form.formState;

  return (
    <FormProvider {...form}>
      <form className="card" noValidate onSubmit={form.handleSubmit(onSubmit, onInvalid)}>
        <GeneralErrors messages={generalErrorMessages(errors)} />

        {fields.map((field) => (
          <FieldShell key={field.definition.name} field={field} formId={formId} />
        ))}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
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

function prepareFields(fields: readonly unknown[]): Result<PreparedField[]> {
  const prepared: PreparedField[] = [];
  const names = new Set<string>();
  for (const field of fields) {
    const preparation = prepareField(field);
    if (!preparation.ok) return preparation;
    const { name } = preparation.value.definition;
    if (names.has(name)) return { ok: false, error: `Duplicate Field name "${name}"` };
    names.add(name);
    prepared.push(preparation.value);
  }
  return { ok: true, value: prepared };
}

function FormBlock({ submit, fields }: FormBlockProps) {
  const preparation = useMemo(() => prepareFields(fields), [fields]);
  // react-hook-form reads its default values only once: a changed definition gets a fresh form.
  const definitionKey = useMemo(() => JSON.stringify(fields), [fields]);
  if (!preparation.ok) return <BlockError message={preparation.error} />;
  return <EntryForm key={definitionKey} submit={submit} fields={preparation.value} />;
}

export const formBlock: BlockType<FormBlockProps> = { propsSchema, component: FormBlock };
