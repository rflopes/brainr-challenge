import { z } from "zod";

import type { FieldDefinition } from "@/sdui/fields/fieldDefinition";

export interface ValidationRule<T extends number | string> {
  value: T;
  message?: string;
}

export function normalizeRule<T extends number | string>(
  rule: T | ValidationRule<T> | undefined,
): ValidationRule<T> | undefined {
  if (rule === undefined) {
    return undefined;
  }
  return typeof rule === "object" ? rule : { value: rule };
}

export function requiredMessage(field: FieldDefinition): string {
  return `${field.label} is required`;
}

export function filledInValue(
  field: FieldDefinition,
  schema: z.ZodType<string, string>,
): z.ZodType<string, string> {
  return field.required
    ? z
        .string()
        .min(1, { error: requiredMessage(field) })
        .pipe(schema)
    : z.literal("").or(schema);
}

export function stringValueSchema(field: FieldDefinition): z.ZodType {
  let schema = z.string();
  const minLength = normalizeRule(field.validation.minLength);
  if (minLength) {
    schema = schema.min(minLength.value, {
      error:
        minLength.message ??
        `${field.label} must have at least ${minLength.value} characters`,
    });
  }

  const maxLength = normalizeRule(field.validation.maxLength);
  if (maxLength) {
    schema = schema.max(maxLength.value, {
      error:
        maxLength.message ??
        `${field.label} must have at most ${maxLength.value} characters`,
    });
  }

  const pattern = normalizeRule(field.validation.pattern);
  if (pattern) {
    schema = schema.regex(new RegExp(pattern.value), {
      error: pattern.message ?? `${field.label} has an invalid format`,
    });
  }

  return filledInValue(field, schema);
}
