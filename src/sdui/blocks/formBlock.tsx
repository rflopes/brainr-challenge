import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useMemo, useState } from 'react';
import { FormProvider, useForm, type FieldValues, type GlobalError } from 'react-hook-form';
import { z } from 'zod';
import { apiPathSchema } from '@/api/apiPathSchema';
import { BlockError } from '@/sdui/blocks/BlockError';
import type { BlockType } from '@/sdui/blocks/blockType';
import { FieldShell } from '@/sdui/fields/FieldShell';
import type { PreparedField } from '@/sdui/fields/fieldType';
import { prepareField } from '@/sdui/fields/fieldTypes';
import { ERROR_FORMATS } from '@/sdui/submission/errorFormats';
import { GeneralErrors } from '@/sdui/submission/SubmissionErrorViews';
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

  async function onSubmit(values: FieldValues) {
    setSaved(false);
    const outcome = await submitEntryForm(submit, values, fieldNames);
    if (outcome.kind === 'saved') {
      setSaved(true);
      return;
    }
    const { fieldErrors, generalErrors } = outcome.error;
    const invalidNames = fieldNames.filter((name) => fieldErrors[name]);
    invalidNames.forEach((name, index) => {
      form.setError(name, { type: 'server', message: fieldErrors[name]?.join(' ') }, { shouldFocus: index === 0 });
    });
    generalErrors.forEach((message, index) => {
      form.setError(`root.general${index}`, { type: 'server', message });
    });
  }

  function onInvalid() {
    setSaved(false);
  }

  const { isSubmitting, errors } = form.formState;
  const rootErrors: Record<string, GlobalError> = errors.root ?? {};
  const generalErrors = Object.values(rootErrors).flatMap((error) => (error.message ? [error.message] : []));

  return (
    <FormProvider {...form}>
      <form className="card" onSubmit={form.handleSubmit(onSubmit, onInvalid)}>
        <GeneralErrors messages={generalErrors} />

        {fields.map((field) => (
          <FieldShell key={field.definition.name} field={field} formId={formId} />
        ))}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
        </button>

        {saved && <p className="message">Saved</p>}
      </form>
    </FormProvider>
  );
}

function FormBlock({ submit, fields }: FormBlockProps) {
  const preparations = useMemo(() => fields.map(prepareField), [fields]);
  const prepared: PreparedField[] = [];
  for (const preparation of preparations) {
    if (!preparation.ok) return <BlockError message={preparation.error} />;
    prepared.push(preparation.value);
  }
  return <EntryForm submit={submit} fields={prepared} />;
}

export const formBlock: BlockType<FormBlockProps> = { propsSchema, component: FormBlock };
