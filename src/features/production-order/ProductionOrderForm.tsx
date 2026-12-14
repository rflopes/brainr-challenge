import { useId, useState, type FormEvent } from 'react';
import { emptySubmissionError, type SubmissionError } from '@/sdui/submission/errorFormats';
import { fieldErrorId, fieldErrorProps } from '@/sdui/submission/fieldErrorProps';
import { FieldErrors, GeneralErrors } from '@/sdui/submission/SubmissionErrorViews';
import { submitEntryForm, type SubmissionTarget } from '@/sdui/submission/submitEntryForm';

const PRODUCTS = [
  { code: 'PRD-A', name: 'Product A' },
  { code: 'PRD-B', name: 'Product B' },
  { code: 'PRD-C', name: 'Product C' },
];

const TARGET: SubmissionTarget = { endpoint: '/api/production-orders', method: 'POST', errorFormat: 'error-list' };
const FIELD_NAMES = ['productCode', 'quantity', 'productionDate'] as const;

type FieldName = (typeof FIELD_NAMES)[number];

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function ProductionOrderForm() {
  const [product, setProduct] = useState('PRD-A');
  const [quantity, setQuantity] = useState('100');
  const [productionDate, setProductionDate] = useState(today());
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<SubmissionError>(emptySubmissionError);
  const errorId = useId();

  function fieldProps(field: FieldName) {
    return fieldErrorProps(errors, errorId, field);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);

    if (quantity === '') {
      setErrors({ fieldErrors: { quantity: ['Quantity is required'] }, generalErrors: [] });
      return;
    }

    setSaving(true);
    setErrors(emptySubmissionError());
    const outcome = await submitEntryForm(
      TARGET,
      { productCode: product, quantity: Number(quantity), productionDate },
      FIELD_NAMES,
    );
    setSaving(false);
    if (outcome.kind === 'saved') {
      setSaved(true);
    } else {
      setErrors(outcome.error);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Production Order</h2>

      <GeneralErrors messages={errors.generalErrors} />

      <div className="field">
        <label>
          Product
          <select value={product} onChange={(e) => setProduct(e.target.value)} {...fieldProps('productCode')}>
            {PRODUCTS.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <FieldErrors id={fieldErrorId(errorId, 'productCode')} messages={errors.fieldErrors.productCode} />
      </div>

      <div className="field">
        <label>
          Quantity
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            {...fieldProps('quantity')}
          />
        </label>
        <FieldErrors id={fieldErrorId(errorId, 'quantity')} messages={errors.fieldErrors.quantity} />
      </div>

      <div className="field">
        <label>
          Production date
          <input
            type="date"
            value={productionDate}
            onChange={(e) => setProductionDate(e.target.value)}
            {...fieldProps('productionDate')}
          />
        </label>
        <FieldErrors id={fieldErrorId(errorId, 'productionDate')} messages={errors.fieldErrors.productionDate} />
      </div>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>

      {saved && <p className="message">Saved</p>}
    </form>
  );
}
