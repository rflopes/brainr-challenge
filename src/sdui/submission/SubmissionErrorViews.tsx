interface FieldErrorsProps {
  id: string;
  messages: readonly string[] | undefined;
}

export function FieldErrors({ id, messages }: FieldErrorsProps) {
  if (!messages?.length) return null;
  return (
    <span id={id} className="field-error">
      {messages.join(' ')}
    </span>
  );
}

interface GeneralErrorsProps {
  messages: readonly string[];
}

export function GeneralErrors({ messages }: GeneralErrorsProps) {
  if (messages.length === 0) return null;
  return (
    <div role="alert" className="form-errors">
      <ul>
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
