import { type ComponentType, createElement, type ReactElement } from "react";
import { z } from "zod";

import type {
  FieldDefinition,
  ValidationRuleName,
} from "@/sdui/fields/fieldDefinition";
import { resolveValue } from "@/sdui/tokens/valueTokens";
import { parseResult, type Result } from "@/utils/result";

export interface FieldAriaAttributes {
  "aria-required": boolean;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

export interface FieldComponentProps<Props> {
  field: FieldDefinition;
  props: Props;
  ariaAttributes: FieldAriaAttributes;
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
  render: (attributes: FieldAriaAttributes) => ReactElement;
}

export type RegisteredFieldType = (
  definition: FieldDefinition,
) => Result<PreparedField>;

export const noPropsSchema = z.strictObject({});

export type NoProps = z.infer<typeof noPropsSchema>;

function unsupportedValidationRules(
  definition: FieldDefinition,
  supported: readonly ValidationRuleName[],
): string[] {
  return Object.keys(definition.validation).filter(
    (rule) => !supported.some((name) => name === rule),
  );
}

export function registerFieldType<Props extends object>(
  fieldType: FieldType<Props>,
): RegisteredFieldType {
  return (definition) => {
    const invalidField = `Invalid Field "${definition.name}"`;
    const parsedProps = parseResult(
      fieldType.propsSchema,
      definition.props ?? {},
      invalidField,
    );
    if (!parsedProps.ok) {
      return parsedProps;
    }

    const unsupportedRules = unsupportedValidationRules(
      definition,
      fieldType.validationRules,
    );
    if (unsupportedRules.length > 0) {
      return {
        ok: false,
        error: `${invalidField}: ${definition.type} does not support validation ${unsupportedRules.join(", ")}`,
      };
    }

    const valueSchema = fieldType.valueSchema(definition, parsedProps.value);
    if (definition.defaultValue !== undefined) {
      const defaultValue = parseResult(
        valueSchema,
        resolveValue(definition.defaultValue),
        `${invalidField} defaultValue`,
      );
      if (!defaultValue.ok) {
        return defaultValue;
      }
    }

    return {
      ok: true,
      value: {
        definition,
        valueSchema,
        render: (ariaAttributes) =>
          createElement(fieldType.component, {
            field: definition,
            props: parsedProps.value,
            ariaAttributes,
          }),
      },
    };
  };
}
