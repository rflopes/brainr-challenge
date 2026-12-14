import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiClient } from "@/api/apiClient";
import { parseResponse } from "@/api/parseResponse";

const navigationSchema = z.array(
  z.object({ id: z.string().min(1), title: z.string() }),
);

export type Screen = z.infer<typeof navigationSchema>[number];

export function useNavigationQuery(): Screen[] {
  const { data } = useSuspenseQuery({
    queryKey: ["navigation"],
    queryFn: async ({ signal }) =>
      parseResponse(
        navigationSchema,
        await apiClient.get("/api/screens", signal),
        "Navigation",
      ),
  });
  return data;
}
