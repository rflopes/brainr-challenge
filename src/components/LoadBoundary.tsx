import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { type ReactNode, Suspense } from "react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadError } from "@/components/LoadError";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { PermanentError } from "@/utils/permanentError";

interface LoadBoundaryProps {
  errorMessage: string;
  fallbackLayout?: (fallback: ReactNode) => ReactNode;
  children: ReactNode;
}

const asIs = (fallback: ReactNode) => fallback;

export function LoadBoundary({
  errorMessage,
  fallbackLayout = asIs,
  children,
}: LoadBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={(retry, error) =>
            fallbackLayout(
              error instanceof PermanentError ? (
                <LoadError message={error.message} />
              ) : (
                <LoadError message={errorMessage} onRetry={retry} />
              ),
            )
          }
        >
          <Suspense fallback={fallbackLayout(<LoadingIndicator />)}>
            {children}
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
