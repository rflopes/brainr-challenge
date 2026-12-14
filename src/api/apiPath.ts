import { z } from "zod";

const BASE = "http://localhost";

/** True when `fetch` would request exactly `path` on the same origin: no "..", encoded dots, backslashes, query or other host. */
function isCanonicalPath(path: string): boolean {
  const url = new URL(path, BASE);
  return url.origin === BASE && url.pathname === path;
}

export const apiPathSchema = z
  .string()
  .startsWith("/api/", { error: "Must be a relative path starting with /api/" })
  .refine(isCanonicalPath, {
    error:
      'Must be a plain path, without "..", encoded dots, backslashes or a query',
  });

export function assertApiPath(path: string): void {
  if (!apiPathSchema.safeParse(path).success) {
    throw new Error(`Refusing to request a path outside /api/: ${path}`);
  }
}
