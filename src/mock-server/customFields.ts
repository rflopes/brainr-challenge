// The Custom Fields each Customer adds to a kind of Record (ADR-0006).
// Their values are validated here and stored in the Record's `attributes`.

import { ownEntry } from '@/mock-server/customers';

export interface CustomField {
  name: string;
  label: string;
  required: boolean;
  /** Checks a present text value; absent and non-text values are handled by readCustomFields. */
  isValid: (value: string) => boolean;
  /** Shown when isValid fails. */
  message: string;
}

/** Production Orders answer in the `error-list` format, whose errors carry a code. */
interface ProductionOrderCustomField extends CustomField {
  code: string;
}

interface CustomFieldsByKind {
  productionOrder: ProductionOrderCustomField[];
  qualityInspection: CustomField[];
}

export const BATCH_NUMBER_PATTERN = /^[A-Z]{2}-\d{4}$/;
export const BATCH_NUMBER_MESSAGE = 'Batch number must look like AB-1234.';

export const NOTES_MAX_LENGTH = 500;
export const NOTES_MESSAGE = `Notes must have at most ${NOTES_MAX_LENGTH} characters.`;

const customFields: Record<string, Partial<CustomFieldsByKind>> = {
  acme: {
    productionOrder: [
      {
        name: 'batchNumber',
        label: 'Batch number',
        required: true,
        isValid: (value) => BATCH_NUMBER_PATTERN.test(value),
        message: BATCH_NUMBER_MESSAGE,
        code: 'INVALID_BATCH_NUMBER',
      },
    ],
    qualityInspection: [
      {
        name: 'notes',
        label: 'Notes',
        required: false,
        isValid: (value) => value.length <= NOTES_MAX_LENGTH,
        message: NOTES_MESSAGE,
      },
    ],
  },
};

interface InvalidCustomField<Field extends CustomField> {
  field: Field;
  message: string;
}

interface CustomFieldValues<Field extends CustomField> {
  attributes: Record<string, string>;
  invalid: InvalidCustomField<Field>[];
}

function errorFor(field: CustomField, value: unknown): string | null {
  if (value === undefined || value === '') return field.required ? `${field.label} is required.` : null;
  if (typeof value !== 'string') return `${field.label} must be text.`;
  return field.isValid(value) ? null : field.message;
}

/**
 * Reads the Customer's Custom Field values from `input`: valid ones become
 * attributes, invalid ones come with their error. Absent or empty optional
 * values are left out of the attributes.
 */
export function readCustomFields<Kind extends keyof CustomFieldsByKind>(
  customerId: string,
  kind: Kind,
  input: Record<string, unknown>,
): CustomFieldValues<CustomFieldsByKind[Kind][number]> {
  const fields: CustomFieldsByKind[Kind] = ownEntry(customFields, customerId)?.[kind] ?? [];
  const result: CustomFieldValues<CustomFieldsByKind[Kind][number]> = { attributes: {}, invalid: [] };
  for (const field of fields) {
    const value = input[field.name];
    const message = errorFor(field, value);
    if (message !== null) result.invalid.push({ field, message });
    else if (typeof value === 'string' && value !== '') result.attributes[field.name] = value;
  }
  return result;
}
