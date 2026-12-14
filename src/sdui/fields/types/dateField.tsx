import { useFormContext } from "react-hook-form";
import { z } from "zod";

import type { FieldDefinition } from "@/sdui/fields/fieldDefinition";
import {
  type FieldComponentProps,
  type FieldType,
  type NoProps,
  noPropsSchema,
} from "@/sdui/fields/fieldType";
import { filledInValue } from "@/sdui/fields/validation";

function valueSchema(field: FieldDefinition): z.ZodType {
  return filledInValue(
    field,
    z.iso.date({ error: `${field.label} must be a valid date` }),
  );
}

function DateField({ field, ariaAttributes }: FieldComponentProps<NoProps>) {
  const { register } = useFormContext();
  return <input type="date" {...ariaAttributes} {...register(field.name)} />;
}

export const dateField: FieldType<NoProps> = {
  propsSchema: noPropsSchema,
  validationRules: [],
  valueSchema,
  component: DateField,
};
