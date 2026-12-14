import { useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { filledInValue, type FieldDefinition } from '@/sdui/fields/fieldDefinition';
import type { FieldComponentProps, FieldType } from '@/sdui/fields/fieldType';

const propsSchema = z.strictObject({});

type DateFieldProps = z.infer<typeof propsSchema>;

function valueSchema(field: FieldDefinition): z.ZodType {
  return filledInValue(field, z.iso.date({ error: `${field.label} must be a valid date` }));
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
