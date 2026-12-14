import { z } from 'zod';
import { todayIsoDate } from '@/utils/todayIsoDate';

export const valueTokenSchema = z.strictObject({ $token: z.enum(['today']) });

type TokenName = z.infer<typeof valueTokenSchema>['$token'];

const tokenResolvers: Record<TokenName, () => unknown> = {
  today: todayIsoDate,
};

export function resolveValue(value: unknown): unknown {
  const token = valueTokenSchema.safeParse(value);
  return token.success ? tokenResolvers[token.data.$token]() : value;
}
