import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { useLocation } from 'react-router';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { LoadError } from '@/app/LoadError';
import { NavigationBar } from '@/app/NavigationBar';
import { ScreenRoutes } from '@/app/ScreenRoutes';

function ScreenContent() {
  const { pathname } = useLocation();

  return (
    <main className="content">
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            key={pathname}
            onReset={reset}
            fallback={(retry) => <LoadError message="The Screen could not be shown." onRetry={retry} />}
          >
            <ScreenRoutes />
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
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
                  <p role="status">Loading…</p>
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
