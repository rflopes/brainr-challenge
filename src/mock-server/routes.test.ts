// Executable documentation of the backend contract (see docs/api.md).
import { describe, expect, it } from "vitest";

import { todayIso } from "@/mock-server/db";

async function post(path: string, body: unknown, customerId?: string) {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...customerHeader(customerId),
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

async function get(path: string, customerId?: string) {
  const response = await fetch(path, { headers: customerHeader(customerId) });
  return { status: response.status, body: await response.json() };
}

function customerHeader(
  customerId: string | undefined,
): Record<string, string> {
  return customerId === undefined ? {} : { "X-Customer-Id": customerId };
}

const blockTypes = (page: { blocks: { type: string }[] }) =>
  page.blocks.map((block) => block.type);
const fieldNames = (form: { fields: { name: string }[] }) =>
  form.fields.map((field) => field.name);

describe("GET /api/products", () => {
  it("returns the products", async () => {
    expect(await get("/api/products")).toEqual({
      status: 200,
      body: [
        { code: "PRD-A", name: "Product A" },
        { code: "PRD-B", name: "Product B" },
        { code: "PRD-C", name: "Product C" },
      ],
    });
  });
});

describe("unknown routes", () => {
  it("returns 404 with the method and path", async () => {
    expect(await get("/api/unknown")).toEqual({
      status: 404,
      body: { message: "No route for GET /api/unknown" },
    });
  });
});

describe("GET /api/screens", () => {
  it("returns the Navigation as an ordered list of Screens", async () => {
    const response = await fetch("/api/screens");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: "production-order", title: "Production Order" },
      { id: "quality-inspection", title: "Quality Inspection" },
    ]);
  });
});

describe("GET /api/screens/:id", () => {
  it("returns the Production Order Page Definition", async () => {
    const response = await fetch("/api/screens/production-order");

    expect(response.status).toBe(200);
    const page = await response.json();
    expect(page.blocks.map((block: { type: string }) => block.type)).toEqual([
      "heading",
      "form",
    ]);
    expect(page.blocks[1].submit).toEqual({
      endpoint: "/api/production-orders",
      method: "POST",
      errorFormat: "error-list",
    });
    expect(
      page.blocks[1].fields.map((field: { name: string }) => field.name),
    ).toEqual(["productCode", "quantity", "productionDate"]);
  });

  it("returns the Quality Inspection Page Definition", async () => {
    const response = await fetch("/api/screens/quality-inspection");

    expect(response.status).toBe(200);
    const page = await response.json();
    expect(page.blocks.map((block: { type: string }) => block.type)).toEqual([
      "heading",
      "form",
    ]);
    expect(page.blocks[1].submit).toEqual({
      endpoint: "/api/quality-inspections",
      method: "POST",
      errorFormat: "field-map",
    });
    const [productCode, result, inspectionDate] = page.blocks[1].fields;
    expect(productCode).toMatchObject({
      name: "productCode",
      type: "select",
      defaultValue: "PRD-B",
      props: {
        dataSource: {
          endpoint: "/api/products",
          valueKey: "code",
          labelKey: "name",
        },
      },
    });
    expect(result).toMatchObject({
      name: "result",
      type: "select",
      defaultValue: "APPROVED",
      props: {
        options: [
          { value: "APPROVED", label: "Approved" },
          { value: "REJECTED", label: "Rejected" },
        ],
      },
    });
    expect(inspectionDate).toMatchObject({
      name: "inspectionDate",
      type: "date",
      defaultValue: { $token: "today" },
    });
    expect(page.blocks[1].fields).toHaveLength(3);
  });

  it("returns 404 for an unknown Screen", async () => {
    const response = await fetch("/api/screens/unknown");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      message: "Screen unknown not found",
    });
  });
});

describe("POST /api/production-orders", () => {
  const valid = {
    productCode: "PRD-A",
    quantity: 100,
    productionDate: todayIso(),
  };

  it("creates an order", async () => {
    const res = await post("/api/production-orders", valid);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: "PO-00001",
      ...valid,
      attributes: {},
      createdAt: expect.any(String),
    });
  });

  it("accepts the plant capacity itself", async () => {
    expect(
      (await post("/api/production-orders", { ...valid, quantity: 5000 }))
        .status,
    ).toBe(201);
  });

  it.each([
    [
      "an unknown product",
      { productCode: "PRD-X" },
      "productCode",
      "UNKNOWN_PRODUCT",
    ],
    ["a zero quantity", { quantity: 0 }, "quantity", "INVALID_QUANTITY"],
    [
      "a fractional quantity",
      { quantity: 1.5 },
      "quantity",
      "INVALID_QUANTITY",
    ],
    [
      "a quantity over capacity",
      { quantity: 5001 },
      "quantity",
      "MAX_CAPACITY",
    ],
    [
      "a malformed date",
      { productionDate: "14/12/2026" },
      "productionDate",
      "INVALID_DATE",
    ],
  ])("returns 422 for %s", async (_, change, field, code) => {
    const res = await post("/api/production-orders", { ...valid, ...change });
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual([expect.objectContaining({ field, code })]);
  });

  it("returns 422 with field errors", async () => {
    const res = await post("/api/production-orders", {
      ...valid,
      quantity: 9999,
      productionDate: "2000-01-01",
    });
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual([
      expect.objectContaining({ field: "quantity", code: "MAX_CAPACITY" }),
      expect.objectContaining({
        field: "productionDate",
        code: "DATE_IN_PAST",
      }),
    ]);
  });

  it("returns 409 for a duplicate order", async () => {
    await post("/api/production-orders", valid);
    const res = await post("/api/production-orders", valid);
    expect(res.status).toBe(409);
    expect(res.body.errors[0]).toEqual(
      expect.objectContaining({ field: null, code: "DUPLICATE_ORDER" }),
    );
  });
});

describe("POST /api/quality-inspections", () => {
  const valid = {
    productCode: "PRD-B",
    result: "APPROVED",
    inspectionDate: todayIso(),
  };

  it("creates an inspection", async () => {
    const res = await post("/api/quality-inspections", valid);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: "QI-00001",
      ...valid,
      attributes: {},
      createdAt: expect.any(String),
    });
  });

  it("returns 400 with every field error", async () => {
    const res = await post("/api/quality-inspections", {
      productCode: "PRD-X",
      result: "MAYBE",
    });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      message: "Validation failed",
      fieldErrors: {
        productCode: "Unknown product.",
        result: "Result must be APPROVED or REJECTED.",
        inspectionDate: "Inspection date is required.",
      },
    });
  });

  it("returns 400 with field errors", async () => {
    const res = await post("/api/quality-inspections", {
      ...valid,
      inspectionDate: "2999-01-01",
    });
    expect(res.status).toBe(400);
    expect(res.body.fieldErrors).toEqual({
      inspectionDate: "Inspection date cannot be in the future.",
    });
  });

  it("returns 409 for a duplicate inspection", async () => {
    await post("/api/quality-inspections", valid);
    const res = await post("/api/quality-inspections", valid);
    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      message: `Product PRD-B already has an inspection (APPROVED) registered on ${valid.inspectionDate}.`,
    });
  });
});

describe("per-Customer resolution (X-Customer-Id)", () => {
  it("gives every Customer the same Navigation, falling back to the default", async () => {
    const byDefault = await get("/api/screens");

    expect(await get("/api/screens", "acme")).toEqual(byDefault);
    expect(await get("/api/screens", "unknown-customer")).toEqual(byDefault);
  });

  it("returns the acme Production Order with a notice and the batchNumber Custom Field", async () => {
    const { status, body } = await get("/api/screens/production-order", "acme");

    expect(status).toBe(200);
    expect(blockTypes(body)).toEqual(["heading", "notice", "form"]);
    expect(fieldNames(body.blocks[2])).toEqual([
      "productCode",
      "quantity",
      "productionDate",
      "batchNumber",
    ]);
    expect(body.blocks[2].fields[3]).toEqual({
      type: "text",
      name: "batchNumber",
      label: "Batch number",
      required: true,
      validation: {
        pattern: {
          value: "^[A-Z]{2}-\\d{4}$",
          message: "Batch number must look like AB-1234.",
        },
      },
    });
  });

  it("returns the acme Quality Inspection with the optional notes Custom Field", async () => {
    const { status, body } = await get(
      "/api/screens/quality-inspection",
      "acme",
    );

    expect(status).toBe(200);
    expect(blockTypes(body)).toEqual(["heading", "form"]);
    expect(fieldNames(body.blocks[1])).toEqual([
      "productCode",
      "result",
      "inspectionDate",
      "notes",
    ]);
    expect(body.blocks[1].fields[3]).toEqual({
      type: "textarea",
      name: "notes",
      label: "Notes",
      validation: {
        maxLength: {
          value: 500,
          message: "Notes must have at most 500 characters.",
        },
      },
      props: { rows: 4 },
    });
  });

  it("falls back to the default Page Definition when the Customer has no variant", async () => {
    expect(
      await get("/api/screens/quality-inspection", "unknown-customer"),
    ).toEqual(await get("/api/screens/quality-inspection"));
    expect(
      await get("/api/screens/production-order", "unknown-customer"),
    ).toEqual(await get("/api/screens/production-order"));
    expect(await get("/api/screens/production-order", "default")).toEqual(
      await get("/api/screens/production-order"),
    );
  });
});

describe("POST /api/production-orders with Custom Fields", () => {
  const valid = {
    productCode: "PRD-A",
    quantity: 100,
    productionDate: todayIso(),
  };

  it("stores the Customer's Custom Field values in attributes", async () => {
    const res = await post(
      "/api/production-orders",
      { ...valid, batchNumber: "AB-1234" },
      "acme",
    );

    expect(res.status).toBe(201);
    expect(res.body).toEqual(
      expect.objectContaining({
        ...valid,
        attributes: { batchNumber: "AB-1234" },
      }),
    );
    expect(res.body).not.toHaveProperty("batchNumber");
  });

  it.each([
    ["missing", undefined, "Batch number is required."],
    ["empty", "", "Batch number is required."],
    ["malformed", "ab-12", "Batch number must look like AB-1234."],
    ["not a string", 1234, "Batch number must be text."],
  ])(
    "returns 422 with a field error when batchNumber is %s",
    async (_, batchNumber, message) => {
      const res = await post(
        "/api/production-orders",
        { ...valid, batchNumber },
        "acme",
      );

      expect(res.status).toBe(422);
      expect(res.body.errors).toEqual([
        { field: "batchNumber", code: "INVALID_BATCH_NUMBER", message },
      ]);
    },
  );

  it("returns empty attributes and ignores unknown fields for the default Customer", async () => {
    const res = await post("/api/production-orders", {
      ...valid,
      batchNumber: "AB-1234",
    });

    expect(res.status).toBe(201);
    expect(res.body.attributes).toEqual({});
    expect(res.body).not.toHaveProperty("batchNumber");
  });
});

describe("POST /api/quality-inspections with Custom Fields", () => {
  const valid = {
    productCode: "PRD-B",
    result: "APPROVED",
    inspectionDate: todayIso(),
  };

  it("stores acme's notes in attributes", async () => {
    const res = await post(
      "/api/quality-inspections",
      { ...valid, notes: "Scratch on the left panel." },
      "acme",
    );

    expect(res.status).toBe(201);
    expect(res.body).toEqual(
      expect.objectContaining({
        ...valid,
        attributes: { notes: "Scratch on the left panel." },
      }),
    );
    expect(res.body).not.toHaveProperty("notes");
  });

  it.each([
    ["absent", undefined],
    ["empty", ""],
  ])(
    "accepts an inspection whose notes are %s, since they are optional",
    async (_, notes) => {
      const res = await post(
        "/api/quality-inspections",
        { ...valid, notes },
        "acme",
      );

      expect(res.status).toBe(201);
      expect(res.body.attributes).toEqual({});
    },
  );

  it.each([
    ["too long", "x".repeat(501), "Notes must have at most 500 characters."],
    ["not a string", 42, "Notes must be text."],
  ])(
    "returns 400 with a field error when notes are %s",
    async (_, notes, message) => {
      const res = await post(
        "/api/quality-inspections",
        { ...valid, notes },
        "acme",
      );

      expect(res.status).toBe(400);
      expect(res.body.fieldErrors).toEqual({ notes: message });
    },
  );

  it("returns empty attributes and ignores notes for the default Customer", async () => {
    const res = await post("/api/quality-inspections", {
      ...valid,
      notes: "Ignored.",
    });

    expect(res.status).toBe(201);
    expect(res.body.attributes).toEqual({});
  });
});
