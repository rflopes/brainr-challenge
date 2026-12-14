export class SubmissionError extends Error {
  override name = "SubmissionError";

  constructor(
    readonly fieldErrors: Record<string, string[]>,
    readonly generalErrors: string[],
  ) {
    super("The submission was refused");
  }
}
