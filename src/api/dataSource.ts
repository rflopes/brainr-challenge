import { useSuspenseQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { z } from 'zod';
import { apiClient } from '@/api/apiClient';

/** The Data Source answered, but with data its consumer cannot use: loading it again will not help. */
export class InvalidDataSourceError extends Error {
  constructor(readonly endpoint: string, details: string) {
    super(`Invalid Data Source "${endpoint}":\n${details}`);
    this.name = 'InvalidDataSourceError';
  }
}

export function useDataSource<T>(endpoint: string, schema: z.ZodType<T>): T {
  const { data } = useSuspenseQuery({
    queryKey: ['data-source', endpoint],
    queryFn: () => apiClient.get(endpoint),
  });
  const parsed = useMemo(() => schema.safeParse(data), [schema, data]);
  if (!parsed.success) throw new InvalidDataSourceError(endpoint, z.prettifyError(parsed.error));
  return parsed.data;
}
