import { useFormContext } from "react-hook-form";
import { z } from "zod";

import type { FieldComponentProps, FieldType } from "@/sdui/fields/fieldType";
import { stringValueSchema } from "@/sdui/fields/validation";

const propsSchema = z.strictObject({
  rows: z.int().positive().optional(),
});

type TextareaFieldProps = z.infer<typeof propsSchema>;

function TextareaField({
  field,
  props,
  ariaAttributes,
}: FieldComponentProps<TextareaFieldProps>) {
  const { register } = useFormContext();
  return (
    <textarea rows={props.rows} {...ariaAttributes} {...register(field.name)} />
  );
}

export const textareaField: FieldType<TextareaFieldProps> = {
  propsSchema,
  validationRules: ["maxLength"],
  valueSchema: stringValueSchema,
  component: TextareaField,
};
