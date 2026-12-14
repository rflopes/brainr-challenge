import { z } from 'zod';
import { PermanentError } from '@/utils/permanentError';

export class InvalidResponseError extends PermanentError {
  override name = 'InvalidResponseError';

  constructor(subject: string, error: z.ZodError) {
    super(`Invalid ${subject}:\n${z.prettifyError(error)}`);
  }
}

export function parseResponse<T>(schema: z.ZodType<T>, body: unknown, subject: string): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new InvalidResponseError(subject, parsed.error);
  return parsed.data;
}
