import { useFormContext } from "react-hook-form";
import { z } from "zod";

import { apiPathSchema } from "@/api/apiPath";
import { useDataSource } from "@/sdui/dataSource";
import type { FieldDefinition } from "@/sdui/fields/fieldDefinition";
import type {
  FieldAriaAttributes,
  FieldComponentProps,
  FieldType,
} from "@/sdui/fields/fieldType";
import { filledInValue } from "@/sdui/fields/validation";

const optionSchema = z.strictObject({
  value: z.string().min(1),
  label: z.string(),
});

type SelectOption = z.infer<typeof optionSchema>;

const optionsSchema = z
  .array(optionSchema)
  .min(1)
  .refine(
    (options) =>
      new Set(options.map((option) => option.value)).size === options.length,
    { error: "Option values must be unique" },
  );

const dataSourceSchema = z
  .strictObject({
    endpoint: apiPathSchema,
    valueKey: z.string(),
    labelKey: z.string(),
  })
  .transform(({ endpoint, valueKey, labelKey }) => ({
    endpoint,
    optionsSchema: z.array(
      z
        .looseObject({
          [valueKey]: z.union([z.string(), z.number()]),
          [labelKey]: z.string(),
        })
        .transform((item) => ({
          value: String(item[valueKey]),
          label: String(item[labelKey]),
        })),
    ),
  }));

type DataSource = z.infer<typeof dataSourceSchema>;

const propsSchema = z.union([
  z.strictObject({ dataSource: dataSourceSchema }),
  z.strictObject({ options: optionsSchema }),
]);

type SelectFieldProps = z.infer<typeof propsSchema>;

interface SelectInputProps {
  field: FieldDefinition;
  ariaAttributes: FieldAriaAttributes;
  options: readonly SelectOption[];
}

interface DataSourceSelectProps extends Omit<SelectInputProps, "options"> {
  dataSource: DataSource;
}

function valueSchema(
  field: FieldDefinition,
  props: SelectFieldProps,
): z.ZodType {
  if ("dataSource" in props) {
    return filledInValue(field, z.string());
  }
  const values = props.options.map((option) => option.value);
  return filledInValue(
    field,
    z.string().refine((value) => values.includes(value), {
      error: `${field.label} must be one of the options`,
    }),
  );
}

function SelectInput({ field, ariaAttributes, options }: SelectInputProps) {
  const { register } = useFormContext();
  const hasEmptyChoice = !field.required || field.defaultValue === undefined;
  return (
    <select {...ariaAttributes} {...register(field.name)}>
      {hasEmptyChoice && <option value="" />}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function DataSourceSelect({ dataSource, ...input }: DataSourceSelectProps) {
  const options = useDataSource(dataSource.endpoint, dataSource.optionsSchema);
  return <SelectInput {...input} options={options} />;
}

function SelectField({
  props,
  ...input
}: FieldComponentProps<SelectFieldProps>) {
  return "dataSource" in props ? (
    <DataSourceSelect {...input} dataSource={props.dataSource} />
  ) : (
    <SelectInput {...input} options={props.options} />
  );
}

export const selectField: FieldType<SelectFieldProps> = {
  propsSchema,
  validationRules: [],
  valueSchema,
  component: SelectField,
};
