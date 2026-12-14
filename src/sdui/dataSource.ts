import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { z } from "zod";

import { apiClient } from "@/api/apiClient";
import { parseResponse } from "@/api/parseResponse";

export function useDataSource<T>(endpoint: string, schema: z.ZodType<T>): T {
  const { data } = useSuspenseQuery({
    queryKey: ["data-source", endpoint],
    queryFn: ({ signal }) => apiClient.get(endpoint, signal),
  });
  return useMemo(
    () => parseResponse(schema, data, `Data Source "${endpoint}"`),
    [schema, data, endpoint],
  );
}
