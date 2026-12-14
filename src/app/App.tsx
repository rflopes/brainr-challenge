import { QueryErrorResetBoundary, useQueryClient } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { useLocation } from 'react-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadBoundary } from '@/components/LoadBoundary';
import { LoadError } from '@/components/LoadError';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { switchCustomer } from '@/api/customerSession';
import { CustomerPicker } from '@/app/CustomerPicker';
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
  const queryClient = useQueryClient();
  const [customerSwitches, setCustomerSwitches] = useState(0);

  // Everything below the header belongs to the current Customer: on a switch,
  // drop the cached responses and remount it, so the Navigation and the Screen load again.
  function handleCustomerSwitch(customerId: string) {
    switchCustomer(customerId);
    queryClient.removeQueries();
    setCustomerSwitches((count) => count + 1);
  }

  return (
    <div className="layout">
      <header className="shellbar">
        <img className="shellbar-logo" src="/brainr-logo.svg" alt="BRAINR" />
        <CustomerPicker onSwitch={handleCustomerSwitch} />
      </header>

      <QueryErrorResetBoundary key={customerSwitches}>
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
