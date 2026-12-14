import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { endOutage, serveScreen, startOutage } from '@/test/mockServer';
import { renderApp } from '@/test/renderApp';

const heading = { type: 'heading', text: 'Faulty Screen' };

const workingForm = {
  type: 'form',
  submit: { endpoint: '/api/quality-inspections', method: 'POST', errorFormat: 'field-map' },
  fields: [
    {
      type: 'select',
      name: 'productCode',
      label: 'Product',
      defaultValue: 'PRD-A',
      props: { options: [{ value: 'PRD-A', label: 'Product A' }] },
    },
    {
      type: 'select',
      name: 'result',
      label: 'Result',
      defaultValue: 'APPROVED',
      props: { options: [{ value: 'APPROVED', label: 'Approved' }] },
    },
    { type: 'date', name: 'inspectionDate', label: 'Inspection date', defaultValue: { $token: 'today' } },
  ],
};

function productSelect(endpoint: string) {
  return {
    type: 'select',
    name: 'productCode',
    label: 'Product',
    props: { dataSource: { endpoint, valueKey: 'code', labelKey: 'name' } },
  };
}

function formWithField(field: object) {
  return { ...workingForm, fields: [field] };
}

async function openScreenWith(blocks: unknown[]) {
  serveScreen({ id: 'faulty', title: 'Faulty' }, { blocks });
  const app = renderApp();
  await app.openScreen('Faulty');
  return app;
}

async function expectWorkingFormSaves(user: ReturnType<typeof renderApp>['user']) {
  await user.click(await screen.findByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Saved')).toBeInTheDocument();
}

describe('Invalid definitions', () => {
  it('shows an unknown Block Type in place of that Block and keeps the others working', async () => {
    const { user } = await openScreenWith([heading, { type: 'chart', series: [] }, workingForm]);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unsupported component: chart');
    expect(screen.getByRole('heading', { name: 'Faulty Screen' })).toBeInTheDocument();
    await expectWorkingFormSaves(user);
  });

  it('shows an unknown Field Type inside an Entry Form', async () => {
    await openScreenWith([heading, formWithField({ type: 'rating', name: 'score', label: 'Score' })]);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unsupported component: rating');
    expect(screen.getByRole('heading', { name: 'Faulty Screen' })).toBeInTheDocument();
  });

  it('shows the validation message of a Block with invalid props and keeps the others working', async () => {
    const { user } = await openScreenWith([{ type: 'heading', text: 42 }, workingForm]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid Block "heading"');
    expect(alert).toHaveTextContent(/text/);
    expect(alert).toHaveTextContent(/expected string/);
    await expectWorkingFormSaves(user);
  });

  it('shows a Block without a type as an invalid Block', async () => {
    const { user } = await openScreenWith([{ text: 'No type' }, workingForm]);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid Block: .*type/);
    await expectWorkingFormSaves(user);
  });

  it('shows a Field without a name as an invalid Field', async () => {
    await openScreenWith([heading, formWithField({ type: 'date', label: 'Date' })]);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid Field: .*name/);
  });

  it('shows the validation message of a Field with invalid props', async () => {
    await openScreenWith([
      heading,
      formWithField({ type: 'number', name: 'quantity', label: 'Quantity', props: { step: -1 } }),
    ]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid Field "quantity"');
    expect(alert).toHaveTextContent(/step/);
    expect(alert).toHaveTextContent(/expected number to be >0/);
  });

  it.each([
    ['an absolute URL', 'https://example.com/api/quality-inspections'],
    ['a path outside /api/', '/quality-inspections'],
    ['a ".." segment', '/api/../admin'],
    ['an encoded ".." segment', '/api/%2e%2E/admin'],
    ['backslashes', '/api/x\\..\\..\\admin'],
    ['a protocol-relative URL', '//example.com/api/quality-inspections'],
  ])('rejects a submission endpoint with %s', async (_, endpoint) => {
    await openScreenWith([heading, { ...workingForm, submit: { ...workingForm.submit, endpoint } }]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid Block "form"');
    expect(alert).toHaveTextContent(/submit\.endpoint/);
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it.each([
    ['an absolute URL', 'https://example.com/api/products'],
    ['a path outside /api/', '/products'],
    ['a ".." segment', '/api/../products'],
    ['an encoded ".." segment', '/api/.%2e/products'],
  ])('rejects a Data Source with %s', async (_, endpoint) => {
    await openScreenWith([
      heading,
      formWithField(productSelect(endpoint)),
    ]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid Field "productCode"');
    expect(alert).toHaveTextContent(/dataSource\.endpoint/);
  });
});

describe('Data Source failures', () => {
  it('shows the validation message, without "Try again", when a Data Source answers data of the wrong shape', async () => {
    await openScreenWith([
      heading,
      formWithField({
        ...productSelect('/api/products'),
        props: { dataSource: { endpoint: '/api/products', valueKey: 'code', labelKey: 'title' } },
      }),
    ]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid Data Source "/api/products"');
    expect(alert).toHaveTextContent(/title/);
    expect(within(alert).queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Faulty Screen' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Product')).not.toBeInTheDocument();
  });


  it('shows an error with "Try again" in that Block and renders the Entry Form once the source recovers', async () => {
    startOutage('/api/products');
    const { user } = await openScreenWith([
      heading,
      formWithField(productSelect('/api/products')),
    ]);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('This content could not be loaded.');
    expect(screen.getByRole('heading', { name: 'Faulty Screen' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Product')).not.toBeInTheDocument();

    endOutage('/api/products');
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));

    const product = await screen.findByLabelText('Product');
    expect(within(product).getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Product A',
      'Product B',
      'Product C',
    ]);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
