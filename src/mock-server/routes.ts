// Route handlers of the simulated backend.
// The contract is documented in docs/api.md.
//
// Note: the two business endpoints were written by different teams at
// different times, so their error formats differ. This is a known legacy
// inconsistency of the backend and is not expected to change soon.

import {
  DEFAULT_CUSTOMER,
  forCustomer,
  ownEntry,
} from "@/mock-server/customers";
import { readCustomFields } from "@/mock-server/customFields";
import { db, type InspectionResult, nextId, todayIso } from "@/mock-server/db";

export interface MockResponse {
  status: number;
  body?: unknown;
}

export interface MockRequest {
  method: string;
  path: string;
  params: Record<string, string | undefined>;
  query: URLSearchParams;
  body: unknown;
  customerId: string;
}

export interface Route {
  method: string;
  path: string;
  handle: (request: MockRequest) => MockResponse;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function productExists(code: unknown): boolean {
  return typeof code === "string" && db.products.some((p) => p.code === code);
}

// ---------------------------------------------------------------------------
// GET /api/screens
// ---------------------------------------------------------------------------
const listScreens: Route = {
  method: "GET",
  path: "/api/screens",
  handle: ({ customerId }) => ({
    status: 200,
    body: forCustomer(db.navigation, customerId),
  }),
};

// ---------------------------------------------------------------------------
// GET /api/screens/:id
// ---------------------------------------------------------------------------
const getPageDefinition: Route = {
  method: "GET",
  path: "/api/screens/:id",
  handle: ({ params, customerId }) => {
    const id = params.id ?? "";
    const customerPages = ownEntry(db.pageDefinitions, customerId) ?? {};
    const defaultPages = ownEntry(db.pageDefinitions, DEFAULT_CUSTOMER) ?? {};
    const page = ownEntry(customerPages, id) ?? ownEntry(defaultPages, id);
    if (!page) {
      return { status: 404, body: { message: `Screen ${id} not found` } };
    }
    return { status: 200, body: page };
  },
};

// ---------------------------------------------------------------------------
// GET /api/products
// ---------------------------------------------------------------------------
const listProducts: Route = {
  method: "GET",
  path: "/api/products",
  handle: () => ({ status: 200, body: db.products }),
};

// ---------------------------------------------------------------------------
// POST /api/production-orders
// Errors: 422 / 409 with { errors: [{ field, code, message }] }
// ---------------------------------------------------------------------------
const MAX_PLANT_CAPACITY = 5000;

const createProductionOrder: Route = {
  method: "POST",
  path: "/api/production-orders",
  handle: ({ body, customerId }) => {
    const input = asRecord(body);
    const errors: { field: string | null; code: string; message: string }[] =
      [];

    if (!productExists(input.productCode)) {
      errors.push({
        field: "productCode",
        code: "UNKNOWN_PRODUCT",
        message: "Unknown product.",
      });
    }

    const quantity = input.quantity;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      errors.push({
        field: "quantity",
        code: "INVALID_QUANTITY",
        message: "Quantity must be a positive whole number.",
      });
    } else if (quantity > MAX_PLANT_CAPACITY) {
      errors.push({
        field: "quantity",
        code: "MAX_CAPACITY",
        message: `Quantity exceeds the plant capacity (${MAX_PLANT_CAPACITY}).`,
      });
    }

    const productionDate = input.productionDate;
    if (typeof productionDate !== "string" || !ISO_DATE.test(productionDate)) {
      errors.push({
        field: "productionDate",
        code: "INVALID_DATE",
        message: "Production date is required.",
      });
    } else if (productionDate < todayIso()) {
      errors.push({
        field: "productionDate",
        code: "DATE_IN_PAST",
        message: "Production date cannot be in the past.",
      });
    }

    const { attributes, invalid } = readCustomFields(
      customerId,
      "productionOrder",
      input,
    );
    for (const { field, message } of invalid) {
      errors.push({ field: field.name, code: field.code, message });
    }

    if (errors.length > 0) {
      return { status: 422, body: { errors } };
    }

    const duplicate = db.productionOrders.find(
      (o) =>
        o.productCode === input.productCode &&
        o.productionDate === productionDate,
    );
    if (duplicate) {
      return {
        status: 409,
        body: {
          errors: [
            {
              field: null,
              code: "DUPLICATE_ORDER",
              message: `Production order ${duplicate.id} already exists for this product on ${String(productionDate)}.`,
            },
          ],
        },
      };
    }

    const record = {
      id: nextId("PO"),
      productCode: input.productCode as string,
      quantity: quantity as number,
      productionDate: productionDate as string,
      attributes,
      createdAt: new Date().toISOString(),
    };
    db.productionOrders.push(record);
    return { status: 201, body: record };
  },
};

// ---------------------------------------------------------------------------
// POST /api/quality-inspections
// Errors: 400 with { message, fieldErrors: { [field]: message } }
//         409 with { message }
// ---------------------------------------------------------------------------
const RESULTS: InspectionResult[] = ["APPROVED", "REJECTED"];

const createQualityInspection: Route = {
  method: "POST",
  path: "/api/quality-inspections",
  handle: ({ body, customerId }) => {
    const input = asRecord(body);
    const fieldErrors: Record<string, string> = {};

    if (!productExists(input.productCode)) {
      fieldErrors.productCode = "Unknown product.";
    }
    if (!RESULTS.includes(input.result as InspectionResult)) {
      fieldErrors.result = "Result must be APPROVED or REJECTED.";
    }
    const inspectionDate = input.inspectionDate;
    if (typeof inspectionDate !== "string" || !ISO_DATE.test(inspectionDate)) {
      fieldErrors.inspectionDate = "Inspection date is required.";
    } else if (inspectionDate > todayIso()) {
      fieldErrors.inspectionDate = "Inspection date cannot be in the future.";
    }
    const { attributes, invalid } = readCustomFields(
      customerId,
      "qualityInspection",
      input,
    );
    for (const { field, message } of invalid) {
      fieldErrors[field.name] = message;
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        status: 400,
        body: { message: "Validation failed", fieldErrors },
      };
    }

    const duplicate = db.qualityInspections.find(
      (i) =>
        i.productCode === input.productCode &&
        i.inspectionDate === inspectionDate,
    );
    if (duplicate) {
      return {
        status: 409,
        body: {
          message: `Product ${String(input.productCode)} already has an inspection (${duplicate.result}) registered on ${String(inspectionDate)}.`,
        },
      };
    }

    const record = {
      id: nextId("QI"),
      productCode: input.productCode as string,
      result: input.result as InspectionResult,
      inspectionDate: inspectionDate as string,
      attributes,
      createdAt: new Date().toISOString(),
    };
    db.qualityInspections.push(record);
    return { status: 201, body: record };
  },
};

export const routes: Route[] = [
  listScreens,
  getPageDefinition,
  listProducts,
  createProductionOrder,
  createQualityInspection,
];
