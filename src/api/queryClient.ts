import { QueryClient } from "@tanstack/react-query";

import { HttpError } from "@/api/errors";

interface QueryClientOptions {
  retryDelay?: number;
}

const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown): boolean {
  const transient =
    error instanceof TypeError ||
    (error instanceof HttpError && error.status >= 500);
  return transient && failureCount < MAX_RETRIES;
}

export function createQueryClient({
  retryDelay,
}: QueryClientOptions = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        ...(retryDelay === undefined ? {} : { retryDelay }),
        // Definitions and Data Sources change rarely; a focused window should not reload an open form.
        staleTime: 60_000,
        refetchOnWindowFocus: false,
      },
    },
  });
}
