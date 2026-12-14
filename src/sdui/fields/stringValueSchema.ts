import { z } from 'zod';
import { filledInValue, normalizeRule, type FieldDefinition } from '@/sdui/fields/fieldDefinition';

export function stringValueSchema(field: FieldDefinition): z.ZodType {
  let schema = z.string();
  const minLength = normalizeRule(field.validation.minLength);
  if (minLength) {
    schema = schema.min(minLength.value, {
      error: minLength.message ?? `${field.label} must have at least ${minLength.value} characters`,
    });
  }
  const maxLength = normalizeRule(field.validation.maxLength);
  if (maxLength) {
    schema = schema.max(maxLength.value, {
      error: maxLength.message ?? `${field.label} must have at most ${maxLength.value} characters`,
    });
  }
  const pattern = normalizeRule(field.validation.pattern);
  if (pattern) {
    schema = schema.regex(new RegExp(pattern.value), { error: pattern.message ?? `${field.label} has an invalid format` });
  }
  return filledInValue(field, schema);
}
