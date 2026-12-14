import { z } from 'zod';
import { valueTokenSchema } from '@/sdui/tokens/valueTokens';

function rule<T extends z.ZodType>(value: T) {
  return z.union([value, z.strictObject({ value, message: z.string() })]);
}

function isValidRegExp(pattern: string): boolean {
  try {
    new RegExp(pattern);
    return true;
  } catch {
    return false;
  }
}

const validationSchema = z.strictObject({
  min: rule(z.number()).optional(),
  max: rule(z.number()).optional(),
  minLength: rule(z.int().nonnegative()).optional(),
  maxLength: rule(z.int().nonnegative()).optional(),
  pattern: rule(z.string().refine(isValidRegExp, { error: 'Must be a valid regular expression' })).optional(),
});

export const fieldDefinitionSchema = z.strictObject({
  type: z.string(),
  name: z.string().min(1),
  label: z.string(),
  required: z.boolean().default(false),
  defaultValue: z.union([z.string(), z.number(), z.boolean(), valueTokenSchema]).optional(),
  validation: validationSchema.default({}),
  props: z.unknown().optional(),
});

export type FieldDefinition = z.infer<typeof fieldDefinitionSchema>;

export type ValidationRuleName = keyof FieldDefinition['validation'];

export interface ValidationRule<T extends number | string> {
  value: T;
  message?: string;
}

export function normalizeRule<T extends number | string>(
  rule: T | ValidationRule<T> | undefined,
): ValidationRule<T> | undefined {
  if (rule === undefined) return undefined;
  return typeof rule === 'object' ? rule : { value: rule };
}

export function requiredMessage(field: FieldDefinition): string {
  return `${field.label} is required`;
}
