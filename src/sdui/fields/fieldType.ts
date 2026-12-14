import { createElement, type ComponentType, type ReactElement } from 'react';
import { z } from 'zod';
import type { FieldDefinition, ValidationRuleName } from '@/sdui/fields/fieldDefinition';
import type { Result } from '@/utils/result';

export interface FieldElementAttributes {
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
    const props = fieldType.propsSchema.safeParse(definition.props ?? {});
    if (!props.success) {
      return { ok: false, error: `Invalid Field "${definition.name}": ${z.prettifyError(props.error)}` };
    }
    const unsupported = unsupportedRules(definition, fieldType.validationRules);
    if (unsupported.length > 0) {
      return {
        ok: false,
        error: `Invalid Field "${definition.name}": ${definition.type} does not support ${unsupported.join(', ')}`,
      };
    }
    return {
      ok: true,
      value: {
        definition,
        valueSchema: fieldType.valueSchema(definition, props.data),
        render: (attributes) =>
          createElement(fieldType.component, { field: definition, props: props.data, attributes }),
      },
    };
  };
}
