import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadBoundary } from '@/components/LoadBoundary';
import { LoadError } from '@/components/LoadError';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { NavigationBar } from '@/app/NavigationBar';
import { ScreenRoutes } from '@/app/ScreenRoutes';

function ScreenContent() {
  const { pathname } = useLocation();

  return (
    <main className="content">
      <LoadBoundary key={pathname} errorMessage="The Screen could not be shown.">
        <ScreenRoutes />
      </LoadBoundary>
    </main>
  );
}

export function App() {
  return (
    <div className="layout">
      <header className="shellbar">
        <img className="shellbar-logo" src="/brainr-logo.svg" alt="BRAINR" />
      </header>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallback={(retry) => (
              <main className="content">
                <LoadError message="The Navigation could not be loaded." onRetry={retry} />
              </main>
            )}
          >
            <Suspense
              fallback={
                <main className="content">
                  <LoadingIndicator />
                </main>
              }
            >
              <NavigationBar />
              <ScreenContent />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
