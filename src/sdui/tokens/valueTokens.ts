import { z } from "zod";

function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export const valueTokenSchema = z.strictObject({ $token: z.enum(["today"]) });

type TokenName = z.infer<typeof valueTokenSchema>["$token"];

const tokenResolvers: Record<TokenName, () => unknown> = {
  today: todayIsoDate,
};

export function resolveValue(value: unknown): unknown {
  const token = valueTokenSchema.safeParse(value);
  return token.success ? tokenResolvers[token.data.$token]() : value;
}
