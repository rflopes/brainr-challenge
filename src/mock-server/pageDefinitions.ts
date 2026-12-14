import { DEFAULT_CUSTOMER } from "@/mock-server/customers";
import {
  BATCH_NUMBER_MESSAGE,
  BATCH_NUMBER_PATTERN,
  NOTES_MAX_LENGTH,
  NOTES_MESSAGE,
} from "@/mock-server/customFields";

const productionOrderSubmit = {
  endpoint: "/api/production-orders",
  method: "POST",
  errorFormat: "error-list",
};

const productionOrderFields = [
  {
    type: "select",
    name: "productCode",
    label: "Product",
    required: true,
    defaultValue: "PRD-A",
    props: {
      dataSource: {
        endpoint: "/api/products",
        valueKey: "code",
        labelKey: "name",
      },
    },
  },
  {
    type: "number",
    name: "quantity",
    label: "Quantity",
    required: true,
    defaultValue: 100,
    validation: {
      min: { value: 1, message: "Quantity must be at least 1." },
      max: {
        value: 5000,
        message: "Quantity exceeds the plant capacity (5000).",
      },
    },
    props: { step: 1 },
  },
  {
    type: "date",
    name: "productionDate",
    label: "Production date",
    required: true,
    defaultValue: { $token: "today" },
  },
];

const qualityInspectionSubmit = {
  endpoint: "/api/quality-inspections",
  method: "POST",
  errorFormat: "field-map",
};

const qualityInspectionFields = [
  {
    type: "select",
    name: "productCode",
    label: "Product",
    required: true,
    defaultValue: "PRD-B",
    props: {
      dataSource: {
        endpoint: "/api/products",
        valueKey: "code",
        labelKey: "name",
      },
    },
  },
  {
    type: "select",
    name: "result",
    label: "Result",
    required: true,
    defaultValue: "APPROVED",
    props: {
      options: [
        { value: "APPROVED", label: "Approved" },
        { value: "REJECTED", label: "Rejected" },
      ],
    },
  },
  {
    type: "date",
    name: "inspectionDate",
    label: "Inspection date",
    required: true,
    defaultValue: { $token: "today" },
  },
];

const defaultPageDefinitions: Record<string, unknown> = {
  "production-order": {
    blocks: [
      { type: "heading", text: "Production Order" },
      {
        type: "form",
        submit: productionOrderSubmit,
        fields: productionOrderFields,
      },
    ],
  },
  "quality-inspection": {
    blocks: [
      { type: "heading", text: "Quality Inspection" },
      {
        type: "form",
        submit: qualityInspectionSubmit,
        fields: qualityInspectionFields,
      },
    ],
  },
};

const acmePageDefinitions: Record<string, unknown> = {
  "production-order": {
    blocks: [
      { type: "heading", text: "Production Order" },
      {
        type: "notice",
        text: "The plant can produce at most 5000 units of a product per day. Larger orders must be split across dates.",
      },
      {
        type: "form",
        submit: productionOrderSubmit,
        fields: [
          ...productionOrderFields,
          {
            type: "text",
            name: "batchNumber",
            label: "Batch number",
            required: true,
            validation: {
              pattern: {
                value: BATCH_NUMBER_PATTERN.source,
                message: BATCH_NUMBER_MESSAGE,
              },
            },
          },
        ],
      },
    ],
  },
  "quality-inspection": {
    blocks: [
      { type: "heading", text: "Quality Inspection" },
      {
        type: "form",
        submit: qualityInspectionSubmit,
        fields: [
          ...qualityInspectionFields,
          {
            type: "textarea",
            name: "notes",
            label: "Notes",
            validation: {
              maxLength: { value: NOTES_MAX_LENGTH, message: NOTES_MESSAGE },
            },
            props: { rows: 4 },
          },
        ],
      },
    ],
  },
};

export const pageDefinitions: Record<string, Record<string, unknown>> = {
  [DEFAULT_CUSTOMER]: defaultPageDefinitions,
  acme: acmePageDefinitions,
};
