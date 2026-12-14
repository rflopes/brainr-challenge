import { z } from 'zod';
import { normalizeRule, requiredMessage, type FieldDefinition } from '@/sdui/fields/fieldDefinition';

/**
 * Value schema shared by the Field Types whose value is free text. An empty
 * input is the empty string: required Fields reject it, optional ones accept
 * it without applying the other rules.
 */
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
  return field.required
    ? z.string().min(1, { error: requiredMessage(field) }).pipe(schema)
    : z.literal('').or(schema);
}
