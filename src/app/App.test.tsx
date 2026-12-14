import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { todayIso } from '@/mock-server/db';
import { renderApp } from '@/test/renderApp';

describe('Production Order', () => {
  it('saves the default values and keeps them', async () => {
    const { user, openScreen } = renderApp();
    await openScreen('Production Order');

    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(screen.getByLabelText('Product')).toHaveDisplayValue('Product A');
    expect(screen.getByLabelText('Quantity')).toHaveValue(100);
    expect(screen.getByLabelText('Production date')).toHaveValue(todayIso());
  });

  it('shows an error and keeps the values when the submission is refused', async () => {
    const { user, openScreen } = renderApp();
    await openScreen('Production Order');

    const quantity = await screen.findByLabelText('Quantity');
    await user.clear(quantity);
    await user.type(quantity, '6000');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    // Today's generic message; to be tightened to the field-level error later.
    expect(await screen.findByText(/error saving/i)).toBeInTheDocument();
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Product')).toHaveDisplayValue('Product A');
    expect(screen.getByLabelText('Quantity')).toHaveValue(6000);
    expect(screen.getByLabelText('Production date')).toHaveValue(todayIso());
  });
});

describe('Quality Inspection', () => {
  it('saves the default values and keeps them', async () => {
    const { user, openScreen } = renderApp();
    await openScreen('Quality Inspection');

    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(screen.getByLabelText('Product')).toHaveDisplayValue('Product B');
    expect(screen.getByLabelText('Result')).toHaveDisplayValue('Approved');
    expect(screen.getByLabelText('Inspection date')).toHaveValue(todayIso());
  });

  it('shows an error and keeps the values when the submission is refused', async () => {
    const { user, openScreen } = renderApp();
    await openScreen('Quality Inspection');

    const inspectionDate = await screen.findByLabelText('Inspection date');
    await user.clear(inspectionDate);
    await user.type(inspectionDate, '2999-01-01');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    // Today's generic message; to be tightened to the field-level error later.
    expect(await screen.findByText(/error saving/i)).toBeInTheDocument();
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Product')).toHaveDisplayValue('Product B');
    expect(screen.getByLabelText('Result')).toHaveDisplayValue('Approved');
    expect(screen.getByLabelText('Inspection date')).toHaveValue('2999-01-01');
  });
});

describe('Navigation', () => {
  it('shows the Entry Form of the selected Screen', async () => {
    const { openScreen } = renderApp();

    await openScreen('Quality Inspection');
    expect(await screen.findByRole('heading', { name: 'Quality Inspection' })).toBeInTheDocument();
    expect(await screen.findByLabelText('Result')).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity')).not.toBeInTheDocument();

    await openScreen('Production Order');
    expect(await screen.findByRole('heading', { name: 'Production Order' })).toBeInTheDocument();
    expect(await screen.findByLabelText('Quantity')).toBeInTheDocument();
    expect(screen.queryByLabelText('Result')).not.toBeInTheDocument();
  });
});
