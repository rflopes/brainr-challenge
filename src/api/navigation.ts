import { useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { isRecord } from '@/utils/isRecord';

export interface Screen {
  id: string;
  title: string;
}

function isScreen(value: unknown): value is Screen {
  return isRecord(value) && typeof value.id === 'string' && typeof value.title === 'string';
}

function parseNavigation(body: unknown): Screen[] {
  if (!Array.isArray(body) || !body.every(isScreen)) {
    throw new Error('The Navigation response is not a list of Screens');
  }
  return body.map(({ id, title }) => ({ id, title }));
}

export function useNavigationQuery(): Screen[] {
  const { data } = useSuspenseQuery({
    queryKey: ['navigation'],
    queryFn: async () => parseNavigation(await apiClient.get('/api/screens')),
  });
  return data;
}
