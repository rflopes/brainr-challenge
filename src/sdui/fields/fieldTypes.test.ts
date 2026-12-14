import { describe, expect, it } from 'vitest';
import { prepareField } from '@/sdui/fields/fieldTypes';

const select = { type: 'select', name: 'result', label: 'Result' };
const dataSource = { endpoint: '/api/products', valueKey: 'code', labelKey: 'name' };
const options = [
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

describe('select Field Type', () => {
  it('accepts a Data Source', () => {
    expect(prepareField({ ...select, props: { dataSource } }).ok).toBe(true);
  });

  it('accepts inline fixed options', () => {
    expect(prepareField({ ...select, props: { options } }).ok).toBe(true);
  });

  it.each([
    ['neither a Data Source nor options', {}],
    ['both a Data Source and options', { dataSource, options }],
    ['no options', { options: [] }],
    ['an option without a label', { options: [{ value: 'APPROVED' }] }],
    ['an empty option value', { options: [{ value: '', label: 'None' }] }],
    ['repeated option values', { options: [options[0], options[0]] }],
  ])('rejects %s', (_, props) => {
    const prepared = prepareField({ ...select, props });

    expect(prepared.ok).toBe(false);
    expect(!prepared.ok && prepared.error).toMatch(/^Invalid Field "result"/);
  });
});
