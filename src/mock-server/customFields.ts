import { ownEntry } from "@/mock-server/customers";

export interface CustomField {
  name: string;
  label: string;
  required: boolean;
  isValid: (value: string) => boolean;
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

interface InvalidCustomField<Field extends CustomField> {
  field: Field;
  message: string;
}

interface CustomFieldValues<Field extends CustomField> {
  attributes: Record<string, string>;
  invalid: InvalidCustomField<Field>[];
}

export const BATCH_NUMBER_PATTERN = /^[A-Z]{2}-\d{4}$/;
export const BATCH_NUMBER_MESSAGE = "Batch number must look like AB-1234.";

export const NOTES_MAX_LENGTH = 500;
export const NOTES_MESSAGE = `Notes must have at most ${NOTES_MAX_LENGTH} characters.`;

const customFields: Record<string, Partial<CustomFieldsByKind>> = {
  acme: {
    productionOrder: [
      {
        name: "batchNumber",
        label: "Batch number",
        required: true,
        isValid: (value) => BATCH_NUMBER_PATTERN.test(value),
        message: BATCH_NUMBER_MESSAGE,
        code: "INVALID_BATCH_NUMBER",
      },
    ],
    qualityInspection: [
      {
        name: "notes",
        label: "Notes",
        required: false,
        isValid: (value) => value.length <= NOTES_MAX_LENGTH,
        message: NOTES_MESSAGE,
      },
    ],
  },
};

function errorFor(field: CustomField, value: unknown): string | null {
  if (value === undefined || value === "") {
    return field.required ? `${field.label} is required.` : null;
  }
  if (typeof value !== "string") {
    return `${field.label} must be text.`;
  }
  return field.isValid(value) ? null : field.message;
}

export function readCustomFields<Kind extends keyof CustomFieldsByKind>(
  customerId: string,
  kind: Kind,
  input: Record<string, unknown>,
): CustomFieldValues<CustomFieldsByKind[Kind][number]> {
  const fields: CustomFieldsByKind[Kind] =
    ownEntry(customFields, customerId)?.[kind] ?? [];
  const result: CustomFieldValues<CustomFieldsByKind[Kind][number]> = {
    attributes: {},
    invalid: [],
  };

  for (const field of fields) {
    const value = input[field.name];
    const message = errorFor(field, value);
    if (message !== null) {
      result.invalid.push({ field, message });
    } else if (typeof value === "string" && value !== "") {
      result.attributes[field.name] = value;
    }
  }

  return result;
}
