interface BlockErrorProps {
  message: string;
}

export function BlockError({ message }: BlockErrorProps) {
  return (
    <div role="alert" className="card block-error">
      <p>{message}</p>
    </div>
  );
}
