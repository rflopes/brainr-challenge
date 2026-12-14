interface FieldErrorsProps {
  id: string;
  messages: readonly string[] | undefined;
}

export function FieldErrors({ id, messages }: FieldErrorsProps) {
  if (!messages?.length) {
    return null;
  }
  return (
    <span id={id} className="field-error">
      {messages.join(" ")}
    </span>
  );
}
