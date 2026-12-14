import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { optionLabels } from "@/test/queries";
import { renderScreenWith } from "@/test/renderApp";

function formWith(fields: object[]) {
  return {
    type: "form",
    submit: {
      endpoint: "/api/quality-inspections",
      method: "POST",
      errorFormat: "field-map",
    },
    fields,
  };
}

function selectWithOneOption(name: string, label: string, value: string) {
  return {
    type: "select",
    name,
    label,
    defaultValue: value,
    props: { options: [{ value, label: value }] },
  };
}

describe("Record Form behaviour", () => {
  it('announces "Saved" to assistive technologies', async () => {
    const { user } = await renderScreenWith([
      formWith([
        selectWithOneOption("productCode", "Product", "PRD-A"),
        selectWithOneOption("result", "Result", "APPROVED"),
        {
          type: "date",
          name: "inspectionDate",
          label: "Inspection date",
          defaultValue: { $token: "today" },
        },
      ]),
    ]);

    await user.click(await screen.findByRole("button", { name: "Save" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved");
  });

  it("checks whole numbers itself instead of leaving it to the browser", async () => {
    const { user } = await renderScreenWith([
      formWith([{ type: "number", name: "quantity", label: "Quantity" }]),
    ]);

    await user.type(await screen.findByLabelText("Quantity"), "1.5");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Quantity must be a whole number"),
    ).toBeInTheDocument();
  });

  it("checks that a value is a multiple of the step", async () => {
    const { user } = await renderScreenWith([
      formWith([
        {
          type: "number",
          name: "weight",
          label: "Weight",
          props: { step: 0.5 },
        },
      ]),
    ]);

    await user.type(await screen.findByLabelText("Weight"), "0.3");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Weight must be a multiple of 0.5"),
    ).toBeInTheDocument();
  });

  it("lets an optional select be left empty", async () => {
    await renderScreenWith([
      formWith([
        {
          type: "select",
          name: "result",
          label: "Result",
          props: { options: [{ value: "APPROVED", label: "Approved" }] },
        },
      ]),
    ]);

    const result = await screen.findByLabelText("Result");
    expect(optionLabels(result)).toEqual(["", "Approved"]);
    expect(result).toHaveValue("");
  });
});
