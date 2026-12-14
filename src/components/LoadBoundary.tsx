import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadError } from '@/components/LoadError';
import { LoadingIndicator } from '@/components/LoadingIndicator';

interface LoadBoundaryProps {
  errorMessage: string;
  /** Shows a failure that "Try again" cannot fix; return null to show the retryable error instead. */
  renderPermanentError?: (error: unknown) => ReactNode | null;
  children: ReactNode;
}

export function LoadBoundary({ errorMessage, renderPermanentError, children }: LoadBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={(retry, error) =>
            renderPermanentError?.(error) ?? <LoadError message={errorMessage} onRetry={retry} />
          }
        >
          <Suspense fallback={<LoadingIndicator />}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
