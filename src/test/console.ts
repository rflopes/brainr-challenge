import { vi } from "vitest";

export function silenceErrorBoundaryLogs() {
  return vi.spyOn(console, "error").mockImplementation(() => undefined);
}
