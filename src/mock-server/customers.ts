// Customers of the simulated backend (ADR-0005). The Customer comes from the
// X-Customer-Id header; data a Customer has no variant of falls back to the default one.

export const DEFAULT_CUSTOMER = 'default';

export function ownEntry<T>(record: Readonly<Record<string, T>>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

/** The Customer's own entry, or the default Customer's one. */
export function forCustomer<T>(byCustomer: Readonly<Record<string, T>>, customerId: string): T | undefined {
  return ownEntry(byCustomer, customerId) ?? ownEntry(byCustomer, DEFAULT_CUSTOMER);
}
