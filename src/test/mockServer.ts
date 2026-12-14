import { DEFAULT_CUSTOMER } from "@/mock-server/customers";
import { db, type Screen } from "@/mock-server/db";

export function serveScreen(screen: Screen, pageDefinition: unknown): void {
  db.navigation[DEFAULT_CUSTOMER] = [
    // biome-ignore lint/suspicious/noUnnecessaryConditions: Biome ignores noUncheckedIndexedAccess
    ...(db.navigation[DEFAULT_CUSTOMER] ?? []),
    screen,
  ];
  db.pageDefinitions[DEFAULT_CUSTOMER] = {
    ...db.pageDefinitions[DEFAULT_CUSTOMER],
    [screen.id]: pageDefinition,
  };
}

export function startOutage(path: string): void {
  db.outages.add(path);
}

export function endOutage(path: string): void {
  db.outages.delete(path);
}

export function savedProductionOrders(): readonly unknown[] {
  return db.productionOrders;
}

export function savedQualityInspections(): readonly unknown[] {
  return db.qualityInspections;
}

export { todayIso as today } from "@/mock-server/db";
