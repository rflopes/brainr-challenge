import { z } from "zod";

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function parseResult<T>(
  schema: z.ZodType<T>,
  input: unknown,
  errorPrefix: string,
): Result<T> {
  const parsed = schema.safeParse(input);
  return parsed.success
    ? { ok: true, value: parsed.data }
    : { ok: false, error: `${errorPrefix}: ${z.prettifyError(parsed.error)}` };
}
