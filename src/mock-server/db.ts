// In-memory "database" for the simulated backend.
// Data is lost on page reload.

import { DEFAULT_CUSTOMER } from '@/mock-server/customers';
import { pageDefinitions } from '@/mock-server/pageDefinitions';

export interface Product {
  code: string;
  name: string;
}

export interface ProductionOrderRecord {
  id: string;
  productCode: string;
  quantity: number;
  productionDate: string; // YYYY-MM-DD
  /** Values of the Customer's Custom Fields. */
  attributes: Record<string, unknown>;
  createdAt: string; // ISO timestamp
}

export interface Screen {
  id: string;
  title: string;
}

export type InspectionResult = 'APPROVED' | 'REJECTED';

export interface QualityInspectionRecord {
  id: string;
  productCode: string;
  result: InspectionResult;
  inspectionDate: string; // YYYY-MM-DD
  /** Values of the Customer's Custom Fields. */
  attributes: Record<string, unknown>;
  createdAt: string; // ISO timestamp
}

interface Db {
  /** Navigation per Customer; Customers without their own get the default one. */
  navigation: Record<string, Screen[]>;
  /** Page Definitions per Customer and Screen; missing ones fall back to the default Customer's. */
  pageDefinitions: Record<string, Record<string, unknown>>;
  /** Paths that answer 503, to simulate a backend outage. */
  outages: Set<string>;
  products: Product[];
  productionOrders: ProductionOrderRecord[];
  qualityInspections: QualityInspectionRecord[];
}

function seed(): Db {
  return {
    navigation: {
      [DEFAULT_CUSTOMER]: [
        { id: 'production-order', title: 'Production Order' },
        { id: 'quality-inspection', title: 'Quality Inspection' },
      ],
    },
    pageDefinitions: structuredClone(pageDefinitions),
    outages: new Set(),
    products: [
      { code: 'PRD-A', name: 'Product A' },
      { code: 'PRD-B', name: 'Product B' },
      { code: 'PRD-C', name: 'Product C' },
    ],
    productionOrders: [],
    qualityInspections: [],
  };
}

export let db: Db = seed();

export function resetDb(): void {
  db = seed();
}

let sequence = 0;
export function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${String(sequence).padStart(5, '0')}`;
}

/** Today's date in the browser's local time zone, as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
