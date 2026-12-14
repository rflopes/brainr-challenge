import { useFormContext } from 'react-hook-form';
import { z } from 'zod';
import type { FieldComponentProps, FieldType } from '@/sdui/fields/fieldType';
import { stringValueSchema } from '@/sdui/fields/stringValueSchema';

const propsSchema = z.strictObject({});

type TextFieldProps = z.infer<typeof propsSchema>;

function TextField({ field, attributes }: FieldComponentProps<TextFieldProps>) {
  const { register } = useFormContext();
  return <input type="text" {...attributes} {...register(field.name)} />;
}

export const textField: FieldType<TextFieldProps> = {
  propsSchema,
  validationRules: ['minLength', 'maxLength', 'pattern'],
  valueSchema: stringValueSchema,
  component: TextField,
};
