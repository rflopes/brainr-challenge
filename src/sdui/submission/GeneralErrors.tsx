interface GeneralErrorsProps {
  messages: readonly string[];
}

export function GeneralErrors({ messages }: GeneralErrorsProps) {
  if (messages.length === 0) {
    return null;
  }
  return (
    <div role="alert" className="form-errors">
      <ul>
        {messages.map((message, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: two general errors can share the same message
          <li key={index}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
