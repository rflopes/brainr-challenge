import { createElement, type ComponentType, type ReactElement } from 'react';
import type { z } from 'zod';
import type { FieldDefinition, ValidationRuleName } from '@/sdui/fields/fieldDefinition';
import { resolveValue } from '@/sdui/tokens/valueTokens';
import { parseResult, type Result } from '@/utils/result';

export interface FieldElementAttributes {
  'aria-required': boolean;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export interface FieldComponentProps<Props> {
  field: FieldDefinition;
  props: Props;
  attributes: FieldElementAttributes;
}

export interface FieldType<Props extends object> {
  propsSchema: z.ZodType<Props>;
  validationRules: readonly ValidationRuleName[];
  valueSchema: (field: FieldDefinition, props: Props) => z.ZodType;
  component: ComponentType<FieldComponentProps<Props>>;
}

export interface PreparedField {
  definition: FieldDefinition;
  valueSchema: z.ZodType;
  render: (attributes: FieldElementAttributes) => ReactElement;
}

export type RegisteredFieldType = (definition: FieldDefinition) => Result<PreparedField>;

function unsupportedRules(definition: FieldDefinition, supported: readonly ValidationRuleName[]): string[] {
  return Object.keys(definition.validation).filter((rule) => !supported.some((name) => name === rule));
}

export function registerFieldType<Props extends object>(fieldType: FieldType<Props>): RegisteredFieldType {
  return (definition) => {
    const invalidField = `Invalid Field "${definition.name}"`;
    const props = parseResult(fieldType.propsSchema, definition.props ?? {}, invalidField);
    if (!props.ok) return props;
    const unsupported = unsupportedRules(definition, fieldType.validationRules);
    if (unsupported.length > 0) {
      return { ok: false, error: `${invalidField}: ${definition.type} does not support ${unsupported.join(', ')}` };
    }
    const valueSchema = fieldType.valueSchema(definition, props.value);
    if (definition.defaultValue !== undefined) {
      const defaultValue = parseResult(valueSchema, resolveValue(definition.defaultValue), `${invalidField} defaultValue`);
      if (!defaultValue.ok) return defaultValue;
    }
    return {
      ok: true,
      value: {
        definition,
        valueSchema,
        render: (attributes) =>
          createElement(fieldType.component, { field: definition, props: props.value, attributes }),
      },
    };
  };
}
