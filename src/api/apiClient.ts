import { apiPathSchema } from '@/api/apiPathSchema';
import { currentCustomerId } from '@/api/customerSession';

type RequestMethod = 'GET' | 'POST';

export class HttpError extends Error {
  constructor(
    readonly method: RequestMethod,
    readonly path: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`${method} ${path} failed with status ${status}`);
    this.name = 'HttpError';
  }
}

function assertApiPath(path: string): void {
  if (!apiPathSchema.safeParse(path).success) {
    throw new Error(`Refusing to request a path outside /api/: ${path}`);
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function request(method: RequestMethod, path: string, body: unknown, signal?: AbortSignal): Promise<unknown> {
  assertApiPath(path);
  const response = await fetch(path, {
    method,
    headers: {
      'X-Customer-Id': currentCustomerId(),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? null : JSON.stringify(body),
    signal: signal ?? null,
  });
  const responseBody = await readBody(response);
  if (!response.ok) throw new HttpError(method, path, response.status, responseBody);
  return responseBody;
}

export const apiClient = {
  get: (path: string, signal?: AbortSignal): Promise<unknown> => request('GET', path, undefined, signal),
  post: (path: string, body: unknown, signal?: AbortSignal): Promise<unknown> =>
    request('POST', path, body, signal),
};
