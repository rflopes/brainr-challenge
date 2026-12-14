export const DEFAULT_CUSTOMER = "default";

export function ownEntry<T>(
  record: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function forCustomer<T>(
  byCustomer: Readonly<Record<string, T>>,
  customerId: string,
): T | undefined {
  return (
    ownEntry(byCustomer, customerId) ?? ownEntry(byCustomer, DEFAULT_CUSTOMER)
  );
}
