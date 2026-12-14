import { z } from "zod";

import { PermanentError } from "@/utils/permanentError";

export class HttpError extends Error {
  override name = "HttpError";

  constructor(
    request: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`${request} failed with status ${status}`);
  }
}

export class InvalidResponseError extends PermanentError {
  override name = "InvalidResponseError";

  constructor(subject: string, error: z.ZodError) {
    super(`Invalid ${subject}:\n${z.prettifyError(error)}`);
  }
}
