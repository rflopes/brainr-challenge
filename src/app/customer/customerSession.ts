const STORAGE_KEY = "customerId";

export const CUSTOMERS = [
  { id: "default", name: "Default" },
  { id: "acme", name: "ACME" },
] as const;

const DEFAULT_CUSTOMER_ID = CUSTOMERS[0].id;

export function currentCustomerId(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  return (
    CUSTOMERS.find((customer) => customer.id === stored)?.id ??
    DEFAULT_CUSTOMER_ID
  );
}

export function switchCustomer(customerId: string): void {
  localStorage.setItem(STORAGE_KEY, customerId);
}
