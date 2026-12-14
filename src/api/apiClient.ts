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

async function request(method: RequestMethod, path: string, body?: unknown): Promise<unknown> {
  assertApiPath(path);
  const response = await fetch(path, {
    method,
    headers: {
      'X-Customer-Id': currentCustomerId(),
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const responseBody = await readBody(response);
  if (!response.ok) throw new HttpError(method, path, response.status, responseBody);
  return responseBody;
}

export const apiClient = {
  get: (path: string): Promise<unknown> => request('GET', path),
  post: (path: string, body: unknown): Promise<unknown> => request('POST', path, body),
};
