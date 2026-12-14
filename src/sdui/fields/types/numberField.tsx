import { useFormContext } from "react-hook-form";
import { z } from "zod";

import type { FieldDefinition } from "@/sdui/fields/fieldDefinition";
import type { FieldComponentProps, FieldType } from "@/sdui/fields/fieldType";
import { normalizeRule, requiredMessage } from "@/sdui/fields/validation";

const propsSchema = z.strictObject({
  step: z.number().positive().optional(),
});

type NumberFieldProps = z.infer<typeof propsSchema>;

function valueSchema(
  field: FieldDefinition,
  { step }: NumberFieldProps,
): z.ZodType {
  let schema = z.number({
    error: (issue) =>
      issue.input === undefined
        ? requiredMessage(field)
        : `${field.label} must be a number`,
  });

  if (step === undefined || step === 1) {
    schema = schema.int({ error: `${field.label} must be a whole number` });
  } else {
    schema = schema.multipleOf(step, {
      error: `${field.label} must be a multiple of ${step}`,
    });
  }

  const min = normalizeRule(field.validation.min);
  if (min) {
    schema = schema.min(min.value, {
      error: min.message ?? `${field.label} must be at least ${min.value}`,
    });
  }

  const max = normalizeRule(field.validation.max);
  if (max) {
    schema = schema.max(max.value, {
      error: max.message ?? `${field.label} must be at most ${max.value}`,
    });
  }

  return field.required ? schema : schema.optional();
}

function NumberField({
  field,
  props,
  ariaAttributes,
}: FieldComponentProps<NumberFieldProps>) {
  const { register } = useFormContext();
  return (
    <input
      type="number"
      step={props.step}
      {...ariaAttributes}
      {...register(field.name, {
        setValueAs: (value: string) =>
          value === "" ? undefined : Number(value),
      })}
    />
  );
}

export const numberField: FieldType<NumberFieldProps> = {
  propsSchema,
  validationRules: ["min", "max"],
  valueSchema,
  component: NumberField,
};
