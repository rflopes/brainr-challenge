import type { z } from "zod";

import { InvalidResponseError } from "@/api/errors";

export function parseResponse<T>(
  schema: z.ZodType<T>,
  body: unknown,
  subject: string,
): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new InvalidResponseError(subject, parsed.error);
  }
  return parsed.data;
}
