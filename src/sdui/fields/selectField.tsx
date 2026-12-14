import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { apiPathSchema } from '@/api/apiPathSchema';
import { useDataSource } from '@/api/dataSource';
import { requiredMessage, type FieldDefinition } from '@/sdui/fields/fieldDefinition';
import type { FieldComponentProps, FieldType } from '@/sdui/fields/fieldType';

const propsSchema = z.strictObject({
  dataSource: z.strictObject({
    endpoint: apiPathSchema,
    valueKey: z.string(),
    labelKey: z.string(),
  }),
});

type SelectFieldProps = z.infer<typeof propsSchema>;

interface SelectOption {
  value: string;
  label: string;
}

function toOptions(data: unknown, { valueKey, labelKey }: SelectFieldProps['dataSource']): SelectOption[] {
  const option = z
    .looseObject({ [valueKey]: z.union([z.string(), z.number()]), [labelKey]: z.string() })
    .transform((item) => ({ value: String(item[valueKey]), label: String(item[labelKey]) }));
  return z.array(option).parse(data);
}

function valueSchema(field: FieldDefinition): z.ZodType {
  return field.required ? z.string().min(1, { error: requiredMessage(field) }) : z.string();
}

function SelectField({ field, props, attributes }: FieldComponentProps<SelectFieldProps>) {
  const { register } = useFormContext();
  const data = useDataSource(props.dataSource.endpoint);
  const options = useMemo(() => toOptions(data, props.dataSource), [data, props.dataSource]);
  return (
    <select {...attributes} {...register(field.name)}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export const selectField: FieldType<SelectFieldProps> = {
  propsSchema,
  validationRules: [],
  valueSchema,
  component: SelectField,
};
