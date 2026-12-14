// Test-only controls of the simulated backend, so tests can serve faulty
// Page Definitions and failing Data Sources through HTTP instead of mocking fetch.
// The database is reset before each test (see setup.ts).

import { db, type Screen } from '@/mock-server/db';

export function serveScreen(screen: Screen, pageDefinition: unknown): void {
  db.screens.push(screen);
  db.pageDefinitions[screen.id] = pageDefinition;
}

export function startOutage(path: string): void {
  db.outages.add(path);
}

export function endOutage(path: string): void {
  db.outages.delete(path);
}
