interface LoadErrorProps {
  message: string;
  onRetry?: () => void;
}

export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className="card load-error">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
