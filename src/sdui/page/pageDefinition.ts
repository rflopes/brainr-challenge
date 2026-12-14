import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiClient } from "@/api/apiClient";
import { parseResponse } from "@/api/parseResponse";

/** Only the envelope is checked here; each Block is validated by its Block Type (ADR-0008). */
const pageDefinitionSchema = z.looseObject({
  blocks: z.array(z.unknown()),
});

type PageDefinition = z.infer<typeof pageDefinitionSchema>;

export function usePageDefinition(screenId: string): PageDefinition {
  const { data } = useSuspenseQuery({
    queryKey: ["page-definition", screenId],
    queryFn: async ({ signal }) =>
      parseResponse(
        pageDefinitionSchema,
        await apiClient.get(
          `/api/screens/${encodeURIComponent(screenId)}`,
          signal,
        ),
        `Page Definition "${screenId}"`,
      ),
  });
  return data;
}
