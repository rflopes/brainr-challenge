import { assertApiPath } from "@/api/apiPath";
import { HttpError } from "@/api/errors";
import { currentCustomerId } from "@/app/customer/customerSession";

export type SendMethod = "POST";

type RequestMethod = "GET" | SendMethod;

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function request(
  method: RequestMethod,
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  assertApiPath(path);
  const response = await fetch(path, {
    method,
    headers: {
      "X-Customer-Id": currentCustomerId(),
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? null : JSON.stringify(body),
    signal: signal ?? null,
  });
  const responseBody = await readBody(response);
  if (!response.ok) {
    throw new HttpError(`${method} ${path}`, response.status, responseBody);
  }
  return responseBody;
}

export const apiClient = {
  get: (path: string, signal?: AbortSignal): Promise<unknown> =>
    request("GET", path, undefined, signal),
  send: (
    method: SendMethod,
    path: string,
    body: unknown,
    signal?: AbortSignal,
  ): Promise<unknown> => request(method, path, body, signal),
};
