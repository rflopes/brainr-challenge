import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { silenceErrorBoundaryLogs } from "@/test/console";
import { endOutage, serveScreen, startOutage } from "@/test/mockServer";
import { optionLabels } from "@/test/queries";
import { renderApp, renderScreenWith } from "@/test/renderApp";

const heading = { type: "heading", text: "Test Screen heading" };

const workingForm = {
  type: "form",
  submit: {
    endpoint: "/api/quality-inspections",
    method: "POST",
    errorFormat: "field-map",
  },
  fields: [
    {
      type: "select",
      name: "productCode",
      label: "Product",
      defaultValue: "PRD-A",
      props: { options: [{ value: "PRD-A", label: "Product A" }] },
    },
    {
      type: "select",
      name: "result",
      label: "Result",
      defaultValue: "APPROVED",
      props: { options: [{ value: "APPROVED", label: "Approved" }] },
    },
    {
      type: "date",
      name: "inspectionDate",
      label: "Inspection date",
      defaultValue: { $token: "today" },
    },
  ],
};

function productSelect(endpoint: string) {
  return {
    type: "select",
    name: "productCode",
    label: "Product",
    props: { dataSource: { endpoint, valueKey: "code", labelKey: "name" } },
  };
}

function formWithField(field: object) {
  return { ...workingForm, fields: [field] };
}

async function expectWorkingFormSaves(user: UserEvent) {
  await user.click(await screen.findByRole("button", { name: "Save" }));
  expect(await screen.findByText("Saved")).toBeInTheDocument();
}

describe("Invalid definitions", () => {
  it('shows an invalid Page Definition without "Try again", keeping the Navigation', async () => {
    silenceErrorBoundaryLogs();
    serveScreen({ id: "broken", title: "Broken" }, { blocks: "not a list" });
    const { openScreen } = renderApp();
    await openScreen("Broken");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Page Definition "broken"');
    expect(alert).toHaveTextContent(/blocks/);
    expect(
      within(alert).queryByRole("button", { name: "Try again" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });

  it("shows an unknown Block Type in place of that Block and keeps the others working", async () => {
    const { user } = await renderScreenWith([
      heading,
      { type: "chart", series: [] },
      workingForm,
    ]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unsupported component: chart",
    );
    expect(
      screen.getByRole("heading", { name: "Test Screen heading" }),
    ).toBeInTheDocument();
    await expectWorkingFormSaves(user);
  });

  it("shows an unknown Field Type inside a Record Form", async () => {
    await renderScreenWith([
      heading,
      formWithField({ type: "rating", name: "score", label: "Score" }),
    ]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unsupported component: rating",
    );
    expect(
      screen.getByRole("heading", { name: "Test Screen heading" }),
    ).toBeInTheDocument();
  });

  it("shows the validation message of a Block with invalid props and keeps the others working", async () => {
    const { user } = await renderScreenWith([
      { type: "heading", text: 42 },
      workingForm,
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Block "heading"');
    expect(alert).toHaveTextContent(/text/);
    expect(alert).toHaveTextContent(/expected string/);
    await expectWorkingFormSaves(user);
  });

  it("shows a Block without a type as an invalid Block", async () => {
    const { user } = await renderScreenWith([{ text: "No type" }, workingForm]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Invalid Block: .*type/,
    );
    await expectWorkingFormSaves(user);
  });

  it("shows a Field without a name as an invalid Field", async () => {
    await renderScreenWith([
      heading,
      formWithField({ type: "date", label: "Date" }),
    ]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Invalid Field: .*name/,
    );
  });

  it.each([
    ["a dotted name", "batch.number"],
    ["a name with brackets", "items[0]"],
    ["a name with spaces", "batch number"],
    ['the reserved name "root"', "root"],
  ])("rejects a Field with %s", async (_, name) => {
    await renderScreenWith([
      heading,
      formWithField({ type: "text", name, label: "Batch" }),
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Invalid Field");
    expect(alert).toHaveTextContent(/name/);
  });

  it("rejects a default that is neither text, a number nor a Value Token", async () => {
    await renderScreenWith([
      heading,
      formWithField({
        type: "text",
        name: "batch",
        label: "Batch",
        defaultValue: true,
      }),
    ]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Invalid Field: .*defaultValue/,
    );
  });

  it("rejects a Record Form with two Fields of the same name", async () => {
    const date = {
      type: "date",
      name: "inspectionDate",
      label: "Inspection date",
    };
    await renderScreenWith([
      heading,
      { ...workingForm, fields: [date, { ...date, label: "Again" }] },
    ]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      'Duplicate Field name "inspectionDate"',
    );
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();
  });

  it.each([
    [
      "a number Field with a text default",
      {
        type: "number",
        name: "quantity",
        label: "Quantity",
        defaultValue: "abc",
      },
    ],
    [
      "a select with a default that is not an option",
      {
        type: "select",
        name: "result",
        label: "Result",
        defaultValue: "PENDING",
        props: { options: [{ value: "APPROVED", label: "Approved" }] },
      },
    ],
    [
      "a date Field with a text default",
      { type: "date", name: "day", label: "Day", defaultValue: "tomorrow" },
    ],
  ])("rejects %s", async (_, field) => {
    await renderScreenWith([heading, formWithField(field)]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(`Invalid Field "${field.name}"`);
    expect(alert).toHaveTextContent(/defaultValue/);
  });

  it("shows the validation message of a Field with invalid props", async () => {
    await renderScreenWith([
      heading,
      formWithField({
        type: "number",
        name: "quantity",
        label: "Quantity",
        props: { step: -1 },
      }),
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Field "quantity"');
    expect(alert).toHaveTextContent(/step/);
    expect(alert).toHaveTextContent(/expected number to be >0/);
  });

  it.each([
    ["an absolute URL", "https://example.com/api/quality-inspections"],
    ["a path outside /api/", "/quality-inspections"],
    ['a ".." segment', "/api/../admin"],
    ['an encoded ".." segment', "/api/%2e%2E/admin"],
    ["backslashes", "/api/x\\..\\..\\admin"],
    ["a protocol-relative URL", "//example.com/api/quality-inspections"],
  ])("rejects a submission endpoint with %s", async (_, endpoint) => {
    await renderScreenWith([
      heading,
      { ...workingForm, submit: { ...workingForm.submit, endpoint } },
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Block "form"');
    expect(alert).toHaveTextContent(/submit\.endpoint/);
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ["an absolute URL", "https://example.com/api/products"],
    ["a path outside /api/", "/products"],
    ['a ".." segment', "/api/../products"],
    ['an encoded ".." segment', "/api/.%2e/products"],
  ])("rejects a Data Source with %s", async (_, endpoint) => {
    await renderScreenWith([heading, formWithField(productSelect(endpoint))]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Field "productCode"');
    expect(alert).toHaveTextContent(/dataSource\.endpoint/);
  });
});

describe("Data Source failures", () => {
  it('shows the validation message, without "Try again", when a Data Source answers data of the wrong shape', async () => {
    silenceErrorBoundaryLogs();
    await renderScreenWith([
      heading,
      formWithField({
        ...productSelect("/api/products"),
        props: {
          dataSource: {
            endpoint: "/api/products",
            valueKey: "code",
            labelKey: "title",
          },
        },
      }),
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent('Invalid Data Source "/api/products"');
    expect(alert).toHaveTextContent(/title/);
    expect(
      within(alert).queryByRole("button", { name: "Try again" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Test Screen heading" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Product")).not.toBeInTheDocument();
  });

  it('shows an error with "Try again" in that Block and renders the Record Form once the source recovers', async () => {
    silenceErrorBoundaryLogs();
    startOutage("/api/products");
    const { user } = await renderScreenWith([
      heading,
      formWithField(productSelect("/api/products")),
    ]);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("This content could not be loaded.");
    expect(
      screen.getByRole("heading", { name: "Test Screen heading" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Product")).not.toBeInTheDocument();

    endOutage("/api/products");
    await user.click(within(alert).getByRole("button", { name: "Try again" }));

    const product = await screen.findByLabelText("Product");
    expect(optionLabels(product)).toEqual([
      "",
      "Product A",
      "Product B",
      "Product C",
    ]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
