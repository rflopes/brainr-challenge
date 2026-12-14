// The current Customer, standing in for a login session (ADR-0005).
// The HTTP client sends it as X-Customer-Id and the app shell's Customer
// picker switches it; Screens and their Blocks and Fields never read it.

const STORAGE_KEY = 'customerId';

export const CUSTOMERS = [
  { id: 'default', name: 'Default' },
  { id: 'acme', name: 'ACME' },
] as const;

const DEFAULT_CUSTOMER_ID = CUSTOMERS[0].id;

export function currentCustomerId(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  return CUSTOMERS.find((customer) => customer.id === stored)?.id ?? DEFAULT_CUSTOMER_ID;
}

export function switchCustomer(customerId: string): void {
  localStorage.setItem(STORAGE_KEY, customerId);
}
