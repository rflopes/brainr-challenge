// Executable documentation of the backend contract (see docs/api.md).
import { describe, expect, it } from 'vitest';
import { todayIso } from '@/mock-server/db';

async function post(path: string, body: unknown) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

describe('GET /api/screens', () => {
  it('returns the Navigation as an ordered list of Screens', async () => {
    const response = await fetch('/api/screens');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: 'production-order', title: 'Production Order' },
      { id: 'quality-inspection', title: 'Quality Inspection' },
    ]);
  });
});

describe('GET /api/screens/:id', () => {
  it('returns the Production Order Page Definition', async () => {
    const response = await fetch('/api/screens/production-order');

    expect(response.status).toBe(200);
    const page = await response.json();
    expect(page.blocks.map((block: { type: string }) => block.type)).toEqual(['heading', 'form']);
    expect(page.blocks[1].submit).toEqual({
      endpoint: '/api/production-orders',
      method: 'POST',
      errorFormat: 'error-list',
    });
    expect(page.blocks[1].fields.map((field: { name: string }) => field.name)).toEqual([
      'productCode',
      'quantity',
      'productionDate',
    ]);
  });

  it('returns the Quality Inspection Page Definition', async () => {
    const response = await fetch('/api/screens/quality-inspection');

    expect(response.status).toBe(200);
    const page = await response.json();
    expect(page.blocks.map((block: { type: string }) => block.type)).toEqual(['heading', 'form']);
    expect(page.blocks[1].submit).toEqual({
      endpoint: '/api/quality-inspections',
      method: 'POST',
      errorFormat: 'field-map',
    });
    const [productCode, result, inspectionDate] = page.blocks[1].fields;
    expect(productCode).toMatchObject({
      name: 'productCode',
      type: 'select',
      defaultValue: 'PRD-B',
      props: { dataSource: { endpoint: '/api/products', valueKey: 'code', labelKey: 'name' } },
    });
    expect(result).toMatchObject({
      name: 'result',
      type: 'select',
      defaultValue: 'APPROVED',
      props: {
        options: [
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ],
      },
    });
    expect(inspectionDate).toMatchObject({
      name: 'inspectionDate',
      type: 'date',
      defaultValue: { $token: 'today' },
    });
    expect(page.blocks[1].fields).toHaveLength(3);
  });

  it('returns 404 for an unknown Screen', async () => {
    const response = await fetch('/api/screens/unknown');

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ message: 'Screen unknown not found' });
  });
});

describe('POST /api/production-orders', () => {
  const valid = { productCode: 'PRD-A', quantity: 100, productionDate: todayIso() };

  it('creates an order', async () => {
    const res = await post('/api/production-orders', valid);
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^PO-/);
  });

  it('returns 422 with field errors', async () => {
    const res = await post('/api/production-orders', { ...valid, quantity: 9999, productionDate: '2000-01-01' });
    expect(res.status).toBe(422);
    expect(res.body.errors).toEqual([
      expect.objectContaining({ field: 'quantity', code: 'MAX_CAPACITY' }),
      expect.objectContaining({ field: 'productionDate', code: 'DATE_IN_PAST' }),
    ]);
  });

  it('returns 409 for a duplicate order', async () => {
    await post('/api/production-orders', valid);
    const res = await post('/api/production-orders', valid);
    expect(res.status).toBe(409);
    expect(res.body.errors[0]).toEqual(expect.objectContaining({ field: null, code: 'DUPLICATE_ORDER' }));
  });
});

describe('POST /api/quality-inspections', () => {
  const valid = { productCode: 'PRD-B', result: 'APPROVED', inspectionDate: todayIso() };

  it('creates an inspection', async () => {
    const res = await post('/api/quality-inspections', valid);
    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/^QI-/);
  });

  it('returns 400 with field errors', async () => {
    const res = await post('/api/quality-inspections', { ...valid, inspectionDate: '2999-01-01' });
    expect(res.status).toBe(400);
    expect(res.body.fieldErrors).toEqual({ inspectionDate: 'Inspection date cannot be in the future.' });
  });

  it('returns 409 for a duplicate inspection', async () => {
    await post('/api/quality-inspections', valid);
    const res = await post('/api/quality-inspections', valid);
    expect(res.status).toBe(409);
    expect(typeof res.body.message).toBe('string');
  });
});
