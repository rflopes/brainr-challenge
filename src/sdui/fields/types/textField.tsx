import { useFormContext } from "react-hook-form";

import {
  type FieldComponentProps,
  type FieldType,
  type NoProps,
  noPropsSchema,
} from "@/sdui/fields/fieldType";
import { stringValueSchema } from "@/sdui/fields/validation";

function TextField({ field, ariaAttributes }: FieldComponentProps<NoProps>) {
  const { register } = useFormContext();
  return <input type="text" {...ariaAttributes} {...register(field.name)} />;
}

export const textField: FieldType<NoProps> = {
  propsSchema: noPropsSchema,
  validationRules: ["minLength", "maxLength", "pattern"],
  valueSchema: stringValueSchema,
  component: TextField,
};
