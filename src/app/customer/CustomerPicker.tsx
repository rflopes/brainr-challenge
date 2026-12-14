import { CUSTOMERS, currentCustomerId } from "@/app/customer/customerSession";

interface CustomerPickerProps {
  onSwitch: (customerId: string) => void;
}

export function CustomerPicker({ onSwitch }: CustomerPickerProps) {
  return (
    <label className="customer-picker">
      Customer
      <select
        defaultValue={currentCustomerId()}
        onChange={(event) => onSwitch(event.target.value)}
      >
        {CUSTOMERS.map((customer) => (
          <option key={customer.id} value={customer.id}>
            {customer.name}
          </option>
        ))}
      </select>
    </label>
  );
}
