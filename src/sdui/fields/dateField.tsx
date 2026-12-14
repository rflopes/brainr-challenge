import { useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { requiredMessage, type FieldDefinition } from '@/sdui/fields/fieldDefinition';
import type { FieldComponentProps, FieldType } from '@/sdui/fields/fieldType';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const propsSchema = z.strictObject({});

type DateFieldProps = z.infer<typeof propsSchema>;

function valueSchema(field: FieldDefinition): z.ZodType {
  const date = z.string().regex(ISO_DATE, { error: `${field.label} must be a valid date` });
  return field.required ? z.string().min(1, { error: requiredMessage(field) }).pipe(date) : date.or(z.literal(''));
}

function DateField({ field, attributes }: FieldComponentProps<DateFieldProps>) {
  const { register } = useFormContext();
  return <input type="date" {...attributes} {...register(field.name)} />;
}

export const dateField: FieldType<DateFieldProps> = {
  propsSchema,
  validationRules: [],
  valueSchema,
  component: DateField,
};
