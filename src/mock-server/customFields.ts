// The Custom Fields each Customer adds to a kind of Record (ADR-0006).
// Their values are validated here and stored in the Record's `attributes`.

import { ownEntry } from '@/mock-server/customers';

export interface CustomField {
  name: string;
  /** Error code for the `error-list` format. */
  code: string;
  message: string;
  isValid: (value: unknown) => boolean;
}

type RecordKind = 'productionOrder' | 'qualityInspection';

export const BATCH_NUMBER_PATTERN = /^[A-Z]{2}-\d{4}$/;
export const BATCH_NUMBER_MESSAGE = 'Batch number must look like AB-1234.';

const customFields: Record<string, Partial<Record<RecordKind, CustomField[]>>> = {
  acme: {
    productionOrder: [
      {
        name: 'batchNumber',
        code: 'INVALID_BATCH_NUMBER',
        message: BATCH_NUMBER_MESSAGE,
        isValid: (value) => typeof value === 'string' && BATCH_NUMBER_PATTERN.test(value),
      },
    ],
  },
};

interface CustomFieldValues {
  attributes: Record<string, unknown>;
  invalid: CustomField[];
}

/** Splits the Customer's Custom Field values in `input` into valid attributes and invalid Fields. */
export function readCustomFields(customerId: string, kind: RecordKind, input: Record<string, unknown>): CustomFieldValues {
  const fields = ownEntry(customFields, customerId)?.[kind] ?? [];
  const result: CustomFieldValues = { attributes: {}, invalid: [] };
  for (const field of fields) {
    const value = input[field.name];
    if (field.isValid(value)) result.attributes[field.name] = value;
    else result.invalid.push(field);
  }
  return result;
}
