import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { createQueryClient } from "@/api/queryClient";
import { App } from "@/app/App";
import { installMockServer } from "@/mock-server/install";
import "@/styles.css";

installMockServer();

const queryClient = createQueryClient();

const root = document.getElementById("root");
if (!root) {
  throw new Error("The page has no #root element to render the app into");
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
