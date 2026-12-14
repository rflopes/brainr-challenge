import { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { apiPathSchema } from '@/api/apiPathSchema';
import { useDataSource } from '@/api/dataSource';
import { filledInValue, type FieldDefinition } from '@/sdui/fields/fieldDefinition';
import type { FieldComponentProps, FieldElementAttributes, FieldType } from '@/sdui/fields/fieldType';

const dataSourceSchema = z.strictObject({
  endpoint: apiPathSchema,
  valueKey: z.string(),
  labelKey: z.string(),
});

const optionSchema = z.strictObject({ value: z.string().min(1), label: z.string() });

const optionsSchema = z
  .array(optionSchema)
  .min(1)
  .refine((options) => new Set(options.map((option) => option.value)).size === options.length, {
    error: 'Option values must be unique',
  });

const propsSchema = z.union([
  z.strictObject({ dataSource: dataSourceSchema }),
  z.strictObject({ options: optionsSchema }),
]);

type SelectFieldProps = z.infer<typeof propsSchema>;

type DataSource = z.infer<typeof dataSourceSchema>;

type SelectOption = z.infer<typeof optionSchema>;

function dataSourceOptionsSchema({ valueKey, labelKey }: DataSource): z.ZodType<SelectOption[]> {
  const option = z
    .looseObject({ [valueKey]: z.union([z.string(), z.number()]), [labelKey]: z.string() })
    .transform((item) => ({ value: String(item[valueKey]), label: String(item[labelKey]) }));
  return z.array(option);
}

function valueSchema(field: FieldDefinition, props: SelectFieldProps): z.ZodType {
  if (!('options' in props)) return filledInValue(field, z.string());
  const values = props.options.map((option) => option.value);
  return filledInValue(field, z.string().refine((value) => values.includes(value), {
    error: `${field.label} must be one of the options`,
  }));
}

function hasEmptyChoice(field: FieldDefinition): boolean {
  return !field.required || field.defaultValue === undefined;
}

interface SelectInputProps {
  field: FieldDefinition;
  options: readonly SelectOption[];
  attributes: FieldElementAttributes;
}

function SelectInput({ field, options, attributes }: SelectInputProps) {
  const { register } = useFormContext();
  return (
    <select {...attributes} {...register(field.name)}>
      {hasEmptyChoice(field) && <option value="" />}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

interface DataSourceSelectProps {
  field: FieldDefinition;
  dataSource: DataSource;
  attributes: FieldElementAttributes;
}

function DataSourceSelect({ field, dataSource, attributes }: DataSourceSelectProps) {
  const schema = useMemo(() => dataSourceOptionsSchema(dataSource), [dataSource]);
  const options = useDataSource(dataSource.endpoint, schema);
  return <SelectInput field={field} options={options} attributes={attributes} />;
}

function SelectField({ field, props, attributes }: FieldComponentProps<SelectFieldProps>) {
  if ('dataSource' in props) {
    return <DataSourceSelect field={field} dataSource={props.dataSource} attributes={attributes} />;
  }
  return <SelectInput field={field} options={props.options} attributes={attributes} />;
}

export const selectField: FieldType<SelectFieldProps> = {
  propsSchema,
  validationRules: [],
  valueSchema,
  component: SelectField,
};
