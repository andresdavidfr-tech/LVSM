import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/utils';
import { ShippingPage } from './ShippingPage';

describe('ShippingPage', () => {
  it('muestra la política de envíos completa', () => {
    renderWithProviders(<ShippingPage />, { route: '/envios' });
    expect(screen.getByRole('heading', { level: 1, name: 'Política de envíos' })).toBeTruthy();
    expect(screen.getByText('1. Cobertura y métodos de envío')).toBeTruthy();
    expect(screen.getByText('6. Demoras o inconvenientes')).toBeTruthy();
    expect(screen.getByText(/Cotizá tu envío en Andreani/)).toBeTruthy();
  });
});
