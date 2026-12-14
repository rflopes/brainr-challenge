import { useFormContext } from "react-hook-form";

import type { PreparedField } from "@/sdui/fields/fieldType";
import { FieldErrors } from "@/sdui/recordForm/FieldErrors";

interface FieldShellProps {
  field: PreparedField;
  formId: string;
}

export function FieldShell({ field, formId }: FieldShellProps) {
  const { name, label, required } = field.definition;
  const {
    formState: { errors },
  } = useFormContext();
  const message = errors[name]?.message;
  const messages = typeof message === "string" ? [message] : undefined;
  const errorId = `${formId}-${name}`;

  return (
    <div className="field">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: field.render() returns the control */}
      <label>
        {label}
        {field.render({
          "aria-required": required,
          "aria-invalid": messages !== undefined,
          "aria-describedby": messages ? errorId : undefined,
        })}
      </label>
      <FieldErrors id={errorId} messages={messages} />
    </div>
  );
}
