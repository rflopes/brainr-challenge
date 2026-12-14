import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, type MockInstance, vi } from "vitest";

import { silenceErrorBoundaryLogs } from "@/test/console";
import {
  endOutage,
  savedProductionOrders,
  savedQualityInspections,
  startOutage,
  today,
} from "@/test/mockServer";
import { optionLabels } from "@/test/queries";
import { renderApp } from "@/test/renderApp";

function postCalls(fetchSpy: MockInstance<typeof fetch>) {
  return fetchSpy.mock.calls.filter(([, init]) => init?.method === "POST");
}

describe("Production Order", () => {
  it("saves the default values and keeps them", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");

    await user.click(await screen.findByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.getByLabelText("Product")).toHaveDisplayValue("Product A");
    expect(screen.getByLabelText("Quantity")).toHaveValue(100);
    expect(screen.getByLabelText("Production date")).toHaveValue(today());
  });

  it("shows a capacity error next to Quantity and keeps the values", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");

    const quantity = await screen.findByLabelText("Quantity");
    await user.clear(quantity);
    await user.type(quantity, "6000");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Quantity exceeds the plant capacity (5000)."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Quantity")).toHaveAccessibleDescription(
      "Quantity exceeds the plant capacity (5000).",
    );
    expect(screen.getByLabelText("Quantity")).toBeInvalid();
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Product")).toHaveDisplayValue("Product A");
    expect(screen.getByLabelText("Quantity")).toHaveValue(6000);
    expect(screen.getByLabelText("Production date")).toHaveValue(today());
  });

  it("shows a past-date error next to Production date", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");

    const productionDate = await screen.findByLabelText("Production date");
    await user.clear(productionDate);
    await user.type(productionDate, "2000-01-01");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Production date cannot be in the past."),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Production date"),
    ).toHaveAccessibleDescription("Production date cannot be in the past.");
    expect(screen.getByLabelText("Production date")).toHaveValue("2000-01-01");
  });

  it("offers the products from the server", async () => {
    const { openScreen } = renderApp();
    await openScreen("Production Order");

    const product = await screen.findByLabelText("Product");
    expect(optionLabels(product)).toEqual([
      "Product A",
      "Product B",
      "Product C",
    ]);
  });

  it("checks required and minimum values before submitting", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    const quantity = await screen.findByLabelText("Quantity");

    await user.clear(quantity);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Quantity is required")).toBeInTheDocument();
    expect(quantity).toHaveAccessibleDescription("Quantity is required");
    expect(quantity).toHaveFocus();

    await user.type(quantity, "0");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("Quantity must be at least 1."),
    ).toBeInTheDocument();

    const submissions = postCalls(fetchSpy);
    expect(submissions).toHaveLength(0);
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("shows a Conflict at the form level for a duplicate product and date", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");

    const save = await screen.findByRole("button", { name: "Save" });
    await user.click(save);
    await screen.findByText("Saved");
    await user.click(save);

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByRole("listitem")).toHaveTextContent(
      /already exists for this product/,
    );
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Quantity")).toHaveValue(100);
  });
});

describe("Quality Inspection", () => {
  it("saves the default values and keeps them", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    await user.click(await screen.findByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.getByLabelText("Product")).toHaveDisplayValue("Product B");
    expect(screen.getByLabelText("Result")).toHaveDisplayValue("Approved");
    expect(screen.getByLabelText("Inspection date")).toHaveValue(today());
  });

  it("offers the products from the server and the fixed results", async () => {
    const { openScreen } = renderApp();
    await openScreen("Quality Inspection");

    const product = await screen.findByLabelText("Product");
    expect(optionLabels(product)).toEqual([
      "Product A",
      "Product B",
      "Product C",
    ]);
    const result = screen.getByLabelText("Result");
    expect(optionLabels(result)).toEqual(["Approved", "Rejected"]);
  });

  it("saves a rejected inspection", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    await user.selectOptions(
      await screen.findByLabelText("Result"),
      "Rejected",
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    const [submission] = postCalls(fetchSpy);
    expect(JSON.parse(String(submission?.[1]?.body))).toEqual({
      productCode: "PRD-B",
      result: "REJECTED",
      inspectionDate: today(),
    });
  });

  it("shows a future-date error next to Inspection date and keeps the values", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    const inspectionDate = await screen.findByLabelText("Inspection date");
    await user.clear(inspectionDate);
    await user.type(inspectionDate, "2999-01-01");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Inspection date cannot be in the future."),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Inspection date"),
    ).toHaveAccessibleDescription("Inspection date cannot be in the future.");
    expect(screen.getByLabelText("Inspection date")).toBeInvalid();
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Product")).toHaveDisplayValue("Product B");
    expect(screen.getByLabelText("Result")).toHaveDisplayValue("Approved");
    expect(screen.getByLabelText("Inspection date")).toHaveValue("2999-01-01");
  });

  it("shows a Conflict at the form level for a duplicate product and date", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    const save = await screen.findByRole("button", { name: "Save" });
    await user.click(save);
    await screen.findByText("Saved");
    await user.click(save);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /already has an inspection/,
    );
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Result")).toHaveDisplayValue("Approved");
  });
});

describe("Submission failures", () => {
  it("shows a generic error and keeps the values when the network is down", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    const quantity = await screen.findByLabelText("Quantity");
    await user.clear(quantity);
    await user.type(quantity, "250");
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch"),
    );

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The submission could not be saved. Please try again.",
    );
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Quantity")).toHaveValue(250);
  });
});

describe("Server failures", () => {
  it("shows a generic error and keeps the values when the server fails on submission", async () => {
    startOutage("/api/quality-inspections");
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    await user.selectOptions(
      await screen.findByLabelText("Result"),
      "Rejected",
    );
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The submission could not be saved. Please try again.",
    );
    expect(screen.getByLabelText("Result")).toHaveDisplayValue("Rejected");
  });

  it('shows an error with "Try again" when the Screen cannot be loaded, and shows it once it recovers', async () => {
    silenceErrorBoundaryLogs();
    startOutage("/api/screens/quality-inspection");
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("The Screen could not be shown.");
    expect(screen.getByRole("navigation")).toBeInTheDocument();

    endOutage("/api/screens/quality-inspection");
    await user.click(within(alert).getByRole("button", { name: "Try again" }));

    expect(await screen.findByLabelText("Result")).toBeInTheDocument();
  });
});

describe("Navigation", () => {
  it("shows the Record Form of the selected Screen", async () => {
    const { openScreen } = renderApp();

    await openScreen("Quality Inspection");
    expect(
      await screen.findByRole("heading", { name: "Quality Inspection" }),
    ).toBeInTheDocument();
    expect(await screen.findByLabelText("Result")).toBeInTheDocument();
    expect(screen.queryByLabelText("Quantity")).not.toBeInTheDocument();

    await openScreen("Production Order");
    expect(
      await screen.findByRole("heading", { name: "Production Order" }),
    ).toBeInTheDocument();
    expect(await screen.findByLabelText("Quantity")).toBeInTheDocument();
    expect(screen.queryByLabelText("Result")).not.toBeInTheDocument();
  });

  it("shows a loading state while the Navigation loads", async () => {
    renderApp();

    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    expect(await screen.findByRole("navigation")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("status")).not.toBeInTheDocument(),
    );
  });

  it("lists the Screens in the order the server returns them", async () => {
    renderApp();

    const navigation = await screen.findByRole("navigation");
    const titles = within(navigation)
      .getAllByRole("link")
      .map((link) => link.textContent);
    expect(titles).toEqual(["Production Order", "Quality Inspection"]);
  });

  it("opens the first Screen from the root", async () => {
    renderApp({ url: "/" });

    expect(
      await screen.findByRole("heading", { name: "Production Order" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Production Order" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("opens a Screen directly from its URL", async () => {
    renderApp({ url: "/quality-inspection" });

    expect(
      await screen.findByRole("heading", { name: "Quality Inspection" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Quality Inspection" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("marks the selected Screen as current after navigating", async () => {
    const { openScreen } = renderApp();

    await openScreen("Quality Inspection");

    expect(
      screen.getByRole("link", { name: "Quality Inspection" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Production Order" }),
    ).not.toHaveAttribute("aria-current");
  });

  it('shows "Screen not found" for an unknown Screen id', async () => {
    renderApp({ url: "/unknown" });

    expect(
      await screen.findByRole("heading", { name: "Screen not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();
  });

  it('shows "Screen not found" for a URL outside the Screens', async () => {
    renderApp({ url: "/unknown/path" });

    expect(
      await screen.findByRole("heading", { name: "Screen not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });

  describe("when the Navigation cannot be loaded", () => {
    it('shows an error and loads it again on "Try again"', async () => {
      silenceErrorBoundaryLogs();
      startOutage("/api/screens");
      const { user } = renderApp();

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "The Navigation could not be loaded.",
      );
      endOutage("/api/screens");
      await user.click(screen.getByRole("button", { name: "Try again" }));

      expect(await screen.findByRole("navigation")).toBeInTheDocument();
      expect(
        await screen.findByRole("heading", { name: "Production Order" }),
      ).toBeInTheDocument();
    });
  });
});

describe("Customers", () => {
  const PLANT_CAPACITY_NOTICE = /at most 5000 units of a product per day/;

  function customerHeaders(fetchSpy: MockInstance<typeof fetch>) {
    return fetchSpy.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get("X-Customer-Id"),
    );
  }

  async function switchToAcme(user: ReturnType<typeof renderApp>["user"]) {
    await user.selectOptions(await screen.findByLabelText("Customer"), "ACME");
  }

  it("shows no notice or batchNumber on the default Customer's Production Order", async () => {
    const { openScreen } = renderApp();
    await openScreen("Production Order");

    expect(await screen.findByLabelText("Quantity")).toBeInTheDocument();
    expect(screen.getByLabelText("Customer")).toHaveDisplayValue("Default");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Batch number")).not.toBeInTheDocument();
  });

  it("sends the Customer on every request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await screen.findByLabelText("Quantity");

    expect(new Set(customerHeaders(fetchSpy))).toEqual(new Set(["default"]));

    fetchSpy.mockClear();
    await switchToAcme(user);
    await screen.findByLabelText("Batch number");

    expect(fetchSpy).toHaveBeenCalled();
    expect(new Set(customerHeaders(fetchSpy))).toEqual(new Set(["acme"]));
  });

  function holdRequests(path: string, customerId: string) {
    const realFetch = globalThis.fetch;
    const held: AbortSignal[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const isHeld =
        String(input) === path &&
        new Headers(init?.headers).get("X-Customer-Id") === customerId;
      if (!isHeld) {
        return realFetch(input, init);
      }
      const signal = init?.signal;
      if (!signal) {
        return new Promise<Response>(() => undefined);
      }
      held.push(signal);
      return new Promise<Response>((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason));
      });
    });
    return held;
  }

  it("cancels the previous Customer's requests in flight when switching", async () => {
    const held = holdRequests("/api/products", "default");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await waitFor(() => expect(held).toHaveLength(1));

    await switchToAcme(user);

    expect(await screen.findByLabelText("Batch number")).toBeInTheDocument();
    expect(held.every((signal) => signal.aborted)).toBe(true);
  });

  it("cancels a submission in flight when switching", async () => {
    const held = holdRequests("/api/production-orders", "default");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await user.click(await screen.findByRole("button", { name: "Save" }));
    await waitFor(() => expect(held).toHaveLength(1));

    await switchToAcme(user);

    expect(await screen.findByLabelText("Batch number")).toBeInTheDocument();
    expect(held.every((signal) => signal.aborted)).toBe(true);
  });

  it("falls back to the default Customer when the stored one is unknown", async () => {
    localStorage.setItem("customerId", "ghost");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { openScreen } = renderApp();
    await openScreen("Production Order");
    await screen.findByLabelText("Quantity");

    expect(screen.getByLabelText("Customer")).toHaveDisplayValue("Default");
    expect(new Set(customerHeaders(fetchSpy))).toEqual(new Set(["default"]));
  });

  it("reloads the Navigation and the current Screen when switching to acme", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await screen.findByLabelText("Quantity");
    fetchSpy.mockClear();

    await switchToAcme(user);

    expect(await screen.findByRole("note")).toHaveTextContent(
      PLANT_CAPACITY_NOTICE,
    );
    expect(screen.getByLabelText("Batch number")).toBeRequired();
    expect(
      screen.getByRole("link", { name: "Production Order" }),
    ).toHaveAttribute("aria-current", "page");
    const requested = fetchSpy.mock.calls.map(([input]) => String(input));
    expect(requested).toEqual(
      expect.arrayContaining(["/api/screens", "/api/screens/production-order"]),
    );
  });

  it("checks the batchNumber in the client before submitting", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await switchToAcme(user);
    const batchNumber = await screen.findByLabelText("Batch number");

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("Batch number is required"),
    ).toBeInTheDocument();
    expect(batchNumber).toHaveFocus();

    await user.type(batchNumber, "ab-12");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(
      await screen.findByText("Batch number must look like AB-1234."),
    ).toBeInTheDocument();
    expect(batchNumber).toHaveAccessibleDescription(
      "Batch number must look like AB-1234.",
    );

    const submissions = postCalls(fetchSpy);
    expect(submissions).toHaveLength(0);
  });

  it("shows no notes Field on the default Customer's Quality Inspection", async () => {
    const { openScreen } = renderApp();
    await openScreen("Quality Inspection");

    expect(await screen.findByLabelText("Result")).toBeInTheDocument();
    expect(screen.queryByLabelText("Notes")).not.toBeInTheDocument();
  });

  it("saves an acme Quality Inspection with its notes in attributes", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");
    await switchToAcme(user);

    const notes = await screen.findByLabelText("Notes");
    expect(notes.tagName).toBe("TEXTAREA");
    await user.type(notes, "Scratch on the left panel.{enter}Checked twice.");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(notes).toHaveValue("Scratch on the left panel.\nChecked twice.");
    expect(savedQualityInspections()).toEqual([
      expect.objectContaining({
        productCode: "PRD-B",
        result: "APPROVED",
        attributes: { notes: "Scratch on the left panel.\nChecked twice." },
      }),
    ]);
  });

  it("saves an acme Quality Inspection without notes", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");
    await switchToAcme(user);
    await screen.findByLabelText("Notes");

    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(savedQualityInspections()).toEqual([
      expect.objectContaining({ result: "APPROVED", attributes: {} }),
    ]);
  });

  it("checks the length of the notes in the client before submitting", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { user, openScreen } = renderApp();
    await openScreen("Quality Inspection");
    await switchToAcme(user);
    const notes = await screen.findByLabelText("Notes");

    await user.click(notes);
    await user.paste("x".repeat(501));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText("Notes must have at most 500 characters."),
    ).toBeInTheDocument();
    expect(notes).toHaveAccessibleDescription(
      "Notes must have at most 500 characters.",
    );
    expect(postCalls(fetchSpy)).toHaveLength(0);
  });

  it("saves an acme Production Order with its batchNumber in attributes", async () => {
    const { user, openScreen } = renderApp();
    await openScreen("Production Order");
    await switchToAcme(user);

    await user.type(await screen.findByLabelText("Batch number"), "AB-1234");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.getByLabelText("Batch number")).toHaveValue("AB-1234");
    expect(savedProductionOrders()).toEqual([
      expect.objectContaining({
        productCode: "PRD-A",
        quantity: 100,
        attributes: { batchNumber: "AB-1234" },
      }),
    ]);
  });
});
