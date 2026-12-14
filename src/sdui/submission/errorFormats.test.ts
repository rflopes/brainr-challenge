import { describe, expect, it } from "vitest";

import {
  toSubmissionError as convert,
  GENERIC_SUBMISSION_ERROR,
} from "@/sdui/submission/errorFormats";
import { SubmissionError } from "@/sdui/submission/submissionError";

function toSubmissionError(...args: Parameters<typeof convert>) {
  const { fieldErrors, generalErrors } = convert(...args);
  return { fieldErrors, generalErrors };
}

const fields = ["productCode", "quantity", "productionDate"];
const generic = { fieldErrors: {}, generalErrors: [GENERIC_SUBMISSION_ERROR] };

describe("error-list format", () => {
  it("maps each field error to its Field", () => {
    const body = {
      errors: [
        { field: "quantity", code: "MAX_CAPACITY", message: "Too many." },
        {
          field: "productionDate",
          code: "DATE_IN_PAST",
          message: "In the past.",
        },
      ],
    };

    expect(
      toSubmissionError("error-list", { status: 422, body }, fields),
    ).toEqual({
      fieldErrors: {
        quantity: ["Too many."],
        productionDate: ["In the past."],
      },
      generalErrors: [],
    });
  });

  it("keeps every message for the same Field", () => {
    const body = {
      errors: [
        { field: "quantity", code: "A", message: "First." },
        { field: "quantity", code: "B", message: "Second." },
      ],
    };

    expect(
      toSubmissionError("error-list", { status: 422, body }, fields)
        .fieldErrors,
    ).toEqual({
      quantity: ["First.", "Second."],
    });
  });

  it("turns an error without a field into a general error (Conflict)", () => {
    const body = {
      errors: [
        { field: null, code: "DUPLICATE_ORDER", message: "Already exists." },
      ],
    };

    expect(
      toSubmissionError("error-list", { status: 409, body }, fields),
    ).toEqual({
      fieldErrors: {},
      generalErrors: ["Already exists."],
    });
  });

  it("turns a field error with no matching Field into a general error", () => {
    const body = {
      errors: [{ field: "batchNumber", code: "X", message: "Bad batch." }],
    };

    expect(
      toSubmissionError("error-list", { status: 422, body }, fields),
    ).toEqual({
      fieldErrors: {},
      generalErrors: ["Bad batch."],
    });
  });

  it("falls back to the generic error when the body has another shape", () => {
    expect(
      toSubmissionError(
        "error-list",
        { status: 404, body: { message: "No route" } },
        fields,
      ),
    ).toEqual(generic);
    expect(
      toSubmissionError(
        "error-list",
        { status: 422, body: { errors: [] } },
        fields,
      ),
    ).toEqual(generic);
    expect(
      toSubmissionError(
        "error-list",
        { status: 422, body: { errors: [{ field: "quantity" }] } },
        fields,
      ),
    ).toEqual(generic);
  });
});

describe("field-map format", () => {
  const qiFields = ["productCode", "result", "inspectionDate"];

  it("maps each field error to its Field", () => {
    const body = {
      message: "Validation failed",
      fieldErrors: { inspectionDate: "In the future." },
    };

    expect(
      toSubmissionError("field-map", { status: 400, body }, qiFields),
    ).toEqual({
      fieldErrors: { inspectionDate: ["In the future."] },
      generalErrors: [],
    });
  });

  it("turns a field error with no matching Field into a general error", () => {
    const body = {
      message: "Validation failed",
      fieldErrors: { notes: "Too long." },
    };

    expect(
      toSubmissionError("field-map", { status: 400, body }, qiFields),
    ).toEqual({
      fieldErrors: {},
      generalErrors: ["Too long."],
    });
  });

  it("turns a message without field errors into a general error (Conflict)", () => {
    const body = { message: "Already inspected." };

    expect(
      toSubmissionError("field-map", { status: 409, body }, qiFields),
    ).toEqual({
      fieldErrors: {},
      generalErrors: ["Already inspected."],
    });
  });

  it("falls back to the generic error when the body has another shape", () => {
    expect(
      toSubmissionError(
        "field-map",
        { status: 400, body: { fieldErrors: { result: 1 } } },
        qiFields,
      ),
    ).toEqual(generic);
    expect(
      toSubmissionError(
        "field-map",
        { status: 404, body: { message: "No route" } },
        qiFields,
      ),
    ).toEqual(generic);
    expect(
      toSubmissionError("field-map", { status: 400, body: [] }, qiFields),
    ).toEqual(generic);
  });
});

describe("every format", () => {
  it.each(["error-list", "field-map"] as const)(
    "%s: converts into a SubmissionError to throw",
    (format) => {
      expect(
        convert(format, { status: 400, body: undefined }, fields),
      ).toBeInstanceOf(SubmissionError);
    },
  );

  it.each(["error-list", "field-map"] as const)(
    "%s: a 5xx response is a generic error",
    (format) => {
      const body = {
        message: "Internal server error",
        errors: [{ field: null, code: "X", message: "Boom" }],
      };

      expect(toSubmissionError(format, { status: 500, body }, fields)).toEqual(
        generic,
      );
    },
  );

  it.each(["error-list", "field-map"] as const)(
    "%s: a non-JSON body is a generic error",
    (format) => {
      expect(
        toSubmissionError(format, { status: 422, body: undefined }, fields),
      ).toEqual(generic);
    },
  );
});
