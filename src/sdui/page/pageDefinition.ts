import { useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiClient } from '@/api/apiClient';

const pageDefinitionSchema = z.looseObject({
  blocks: z.array(z.unknown()),
});

type PageDefinition = z.infer<typeof pageDefinitionSchema>;

export function usePageDefinition(screenId: string): PageDefinition {
  const { data } = useSuspenseQuery({
    queryKey: ['page-definition', screenId],
    queryFn: async () =>
      pageDefinitionSchema.parse(await apiClient.get(`/api/screens/${encodeURIComponent(screenId)}`)),
  });
  return data;
}
