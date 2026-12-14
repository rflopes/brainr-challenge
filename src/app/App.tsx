import { useQueryClient } from "@tanstack/react-query";
import { Fragment, type ReactNode, useState } from "react";
import { useLocation } from "react-router";

import { CustomerPicker } from "@/app/customer/CustomerPicker";
import { switchCustomer } from "@/app/customer/customerSession";
import { NavigationBar } from "@/app/navigation/NavigationBar";
import { ScreenRoutes } from "@/app/navigation/ScreenRoutes";
import { LoadBoundary } from "@/components/LoadBoundary";

function inContentArea(fallback: ReactNode) {
  return <main className="content">{fallback}</main>;
}

function ScreenContent() {
  const { pathname } = useLocation();

  return (
    <main className="content">
      <LoadBoundary
        key={pathname}
        errorMessage="The Screen could not be shown."
      >
        <ScreenRoutes />
      </LoadBoundary>
    </main>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [customerSwitches, setCustomerSwitches] = useState(0);

  // Cached responses and mounted forms belong to the previous Customer.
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

      <Fragment key={customerSwitches}>
        <LoadBoundary
          errorMessage="The Navigation could not be loaded."
          fallbackLayout={inContentArea}
        >
          <NavigationBar />
          <ScreenContent />
        </LoadBoundary>
      </Fragment>
    </div>
  );
}
