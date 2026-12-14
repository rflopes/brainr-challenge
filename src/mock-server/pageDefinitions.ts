export const pageDefinitions: Record<string, unknown> = {
  'production-order': {
    blocks: [
      { type: 'heading', text: 'Production Order' },
      {
        type: 'form',
        submit: { endpoint: '/api/production-orders', method: 'POST', errorFormat: 'error-list' },
        fields: [
          {
            type: 'select',
            name: 'productCode',
            label: 'Product',
            required: true,
            defaultValue: 'PRD-A',
            props: { dataSource: { endpoint: '/api/products', valueKey: 'code', labelKey: 'name' } },
          },
          {
            type: 'number',
            name: 'quantity',
            label: 'Quantity',
            required: true,
            defaultValue: 100,
            validation: {
              min: { value: 1, message: 'Quantity must be at least 1.' },
              max: { value: 5000, message: 'Quantity exceeds the plant capacity (5000).' },
            },
            props: { step: 1 },
          },
          {
            type: 'date',
            name: 'productionDate',
            label: 'Production date',
            required: true,
            defaultValue: { $token: 'today' },
          },
        ],
      },
    ],
  },
  'quality-inspection': {
    blocks: [
      { type: 'heading', text: 'Quality Inspection' },
      {
        type: 'form',
        submit: { endpoint: '/api/quality-inspections', method: 'POST', errorFormat: 'field-map' },
        fields: [
          {
            type: 'select',
            name: 'productCode',
            label: 'Product',
            required: true,
            defaultValue: 'PRD-B',
            props: { dataSource: { endpoint: '/api/products', valueKey: 'code', labelKey: 'name' } },
          },
          {
            type: 'select',
            name: 'result',
            label: 'Result',
            required: true,
            defaultValue: 'APPROVED',
            props: {
              options: [
                { value: 'APPROVED', label: 'Approved' },
                { value: 'REJECTED', label: 'Rejected' },
              ],
            },
          },
          {
            type: 'date',
            name: 'inspectionDate',
            label: 'Inspection date',
            required: true,
            defaultValue: { $token: 'today' },
          },
        ],
      },
    ],
  },
};
