import { fieldDefinitionSchema } from "@/sdui/fields/fieldDefinition";
import {
  type PreparedField,
  type RegisteredFieldType,
  registerFieldType,
} from "@/sdui/fields/fieldType";
import { dateField } from "@/sdui/fields/types/dateField";
import { numberField } from "@/sdui/fields/types/numberField";
import { selectField } from "@/sdui/fields/types/selectField";
import { textareaField } from "@/sdui/fields/types/textareaField";
import { textField } from "@/sdui/fields/types/textField";
import { ownValue } from "@/utils/ownValue";
import { parseResult, type Result } from "@/utils/result";

const fieldTypes: Record<string, RegisteredFieldType> = {
  number: registerFieldType(numberField),
  date: registerFieldType(dateField),
  select: registerFieldType(selectField),
  text: registerFieldType(textField),
  textarea: registerFieldType(textareaField),
};

export function prepareField(input: unknown): Result<PreparedField> {
  const definition = parseResult(fieldDefinitionSchema, input, "Invalid Field");
  if (!definition.ok) {
    return definition;
  }

  const { type } = definition.value;
  const fieldType = ownValue(fieldTypes, type);
  if (!fieldType) {
    return { ok: false, error: `Unsupported component: ${type}` };
  }

  return fieldType(definition.value);
}

export function prepareFields(
  fields: readonly unknown[],
): Result<PreparedField[]> {
  const prepared: PreparedField[] = [];
  const names = new Set<string>();

  for (const field of fields) {
    const preparation = prepareField(field);
    if (!preparation.ok) {
      return preparation;
    }

    const { name } = preparation.value.definition;
    if (names.has(name)) {
      return { ok: false, error: `Duplicate Field name "${name}"` };
    }
    names.add(name);
    prepared.push(preparation.value);
  }

  return { ok: true, value: prepared };
}
