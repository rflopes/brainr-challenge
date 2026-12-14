import { describe, expect, it } from "vitest";

import { prepareField } from "@/sdui/fields/fieldRegistry";

const select = { type: "select", name: "result", label: "Result" };
const dataSource = {
  endpoint: "/api/products",
  valueKey: "code",
  labelKey: "name",
};
const options = [
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

describe("select Field Type", () => {
  it("accepts a Data Source", () => {
    expect(prepareField({ ...select, props: { dataSource } }).ok).toBe(true);
  });

  it("accepts inline fixed options", () => {
    expect(prepareField({ ...select, props: { options } }).ok).toBe(true);
  });

  it.each([
    ["neither a Data Source nor options", {}],
    ["both a Data Source and options", { dataSource, options }],
    ["no options", { options: [] }],
    ["an option without a label", { options: [{ value: "APPROVED" }] }],
    ["an empty option value", { options: [{ value: "", label: "None" }] }],
    ["repeated option values", { options: [options[0], options[0]] }],
  ])("rejects %s", (_, props) => {
    const prepared = prepareField({ ...select, props });

    expect(prepared.ok).toBe(false);
    expect(!prepared.ok && prepared.error).toMatch(/^Invalid Field "result"/);
  });
});

describe("text Field Type", () => {
  const text = { type: "text", name: "batchNumber", label: "Batch number" };

  it("accepts the length and pattern rules", () => {
    const validation = {
      minLength: 2,
      maxLength: 7,
      pattern: { value: "^[A-Z]{2}-\\d{4}$", message: "Bad." },
    };

    expect(prepareField({ ...text, validation }).ok).toBe(true);
  });

  it.each([
    [
      "an invalid regular expression",
      { pattern: "[A-Z" },
      /valid regular expression/,
    ],
    [
      "a rule it does not support",
      { min: 1 },
      /text does not support validation min/,
    ],
  ])("rejects %s", (_, validation, message) => {
    const prepared = prepareField({ ...text, validation });

    expect(prepared.ok).toBe(false);
    expect(!prepared.ok && prepared.error).toMatch(message);
  });
});

describe("textarea Field Type", () => {
  const textarea = { type: "textarea", name: "notes", label: "Notes" };

  it("accepts rows and the maxLength rule", () => {
    expect(
      prepareField({
        ...textarea,
        validation: { maxLength: 500 },
        props: { rows: 4 },
      }).ok,
    ).toBe(true);
  });

  it.each([
    [
      "a rule it does not support",
      { validation: { pattern: "^x$" } },
      /textarea does not support validation pattern/,
    ],
    ["a non-integer number of rows", { props: { rows: 2.5 } }, /rows/],
    ["an unknown prop", { props: { cols: 40 } }, /cols/],
  ])("rejects %s", (_, definition, message) => {
    const prepared = prepareField({ ...textarea, ...definition });

    expect(prepared.ok).toBe(false);
    expect(!prepared.ok && prepared.error).toMatch(message);
  });
});
