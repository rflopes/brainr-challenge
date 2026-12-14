import { dateField } from '@/sdui/fields/dateField';
import { fieldDefinitionSchema } from '@/sdui/fields/fieldDefinition';
import { registerFieldType, type PreparedField, type RegisteredFieldType } from '@/sdui/fields/fieldType';
import { numberField } from '@/sdui/fields/numberField';
import { selectField } from '@/sdui/fields/selectField';
import { textareaField } from '@/sdui/fields/textareaField';
import { textField } from '@/sdui/fields/textField';
import { ownValue } from '@/utils/ownValue';
import { parseResult, type Result } from '@/utils/result';

const fieldTypes: Record<string, RegisteredFieldType> = {
  number: registerFieldType(numberField),
  date: registerFieldType(dateField),
  select: registerFieldType(selectField),
  text: registerFieldType(textField),
  textarea: registerFieldType(textareaField),
};

export function prepareField(input: unknown): Result<PreparedField> {
  const definition = parseResult(fieldDefinitionSchema, input, 'Invalid Field');
  if (!definition.ok) return definition;
  const { type } = definition.value;
  const fieldType = ownValue(fieldTypes, type);
  if (!fieldType) return { ok: false, error: `Unsupported component: ${type}` };
  return fieldType(definition.value);
}
