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

const TARGET: SubmissionTarget = { endpoint: '/api/quality-inspections', method: 'POST', errorFormat: 'field-map' };
const FIELD_NAMES = ['productCode', 'result', 'inspectionDate'] as const;

type FieldName = (typeof FIELD_NAMES)[number];

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function QualityInspectionForm() {
  const [product, setProduct] = useState('PRD-B');
  const [result, setResult] = useState('APPROVED');
  const [inspectionDate, setInspectionDate] = useState(today());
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
    setSaving(true);
    setErrors(emptySubmissionError());
    const outcome = await submitEntryForm(
      TARGET,
      { productCode: product, result, inspectionDate },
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
      <h2>Quality Inspection</h2>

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
          Result
          <select value={result} onChange={(e) => setResult(e.target.value)} {...fieldProps('result')}>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </label>
        <FieldErrors id={fieldErrorId(errorId, 'result')} messages={errors.fieldErrors.result} />
      </div>

      <div className="field">
        <label>
          Inspection date
          <input
            type="date"
            value={inspectionDate}
            onChange={(e) => setInspectionDate(e.target.value)}
            {...fieldProps('inspectionDate')}
          />
        </label>
        <FieldErrors id={fieldErrorId(errorId, 'inspectionDate')} messages={errors.fieldErrors.inspectionDate} />
      </div>

      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>

      {saved && <p className="message">Saved</p>}
    </form>
  );
}
