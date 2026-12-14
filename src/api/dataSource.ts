import { useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';

export function useDataSource(endpoint: string): unknown {
  const { data } = useSuspenseQuery({
    queryKey: ['data-source', endpoint],
    queryFn: () => apiClient.get(endpoint),
  });
  return data;
}
