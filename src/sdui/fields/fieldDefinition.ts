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

/**
 * A Field's name is a plain identifier: react-hook-form reads dots and brackets
 * as nested paths, and keeps `root` for the form's general errors.
 */
const fieldNameSchema = z
  .string()
  .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, { error: 'Must be a plain identifier (letters, digits and _)' })
  .refine((name) => name !== 'root', { error: '"root" is reserved' });

export const fieldDefinitionSchema = z.strictObject({
  type: z.string(),
  name: fieldNameSchema,
  label: z.string(),
  required: z.boolean().default(false),
  defaultValue: z.union([z.string(), z.number(), valueTokenSchema]).optional(),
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

export function filledInValue(field: FieldDefinition, schema: z.ZodType<string, string>): z.ZodType<string, string> {
  return field.required
    ? z.string().min(1, { error: requiredMessage(field) }).pipe(schema)
    : z.literal('').or(schema);
}
