import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadError } from '@/components/LoadError';
import { LoadingIndicator } from '@/components/LoadingIndicator';

interface LoadBoundaryProps {
  errorMessage: string;
  children: ReactNode;
}

export function LoadBoundary({ errorMessage, children }: LoadBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary onReset={reset} fallback={(retry) => <LoadError message={errorMessage} onRetry={retry} />}>
          <Suspense fallback={<LoadingIndicator />}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
