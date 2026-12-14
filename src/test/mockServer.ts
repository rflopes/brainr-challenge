import { db, type Screen } from '@/mock-server/db';
import { DEFAULT_CUSTOMER } from '@/mock-server/customers';

export function serveScreen(screen: Screen, pageDefinition: unknown): void {
  db.navigation[DEFAULT_CUSTOMER]?.push(screen);
  (db.pageDefinitions[DEFAULT_CUSTOMER] ??= {})[screen.id] = pageDefinition;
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

export { todayIso as today } from '@/mock-server/db';
