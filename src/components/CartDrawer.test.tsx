import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../test/utils';
import { CartDrawer } from './CartDrawer';
import { ProductCard } from './product/ProductCard';
import { useCart } from '../hooks/useCart';
import { STATIC_PRODUCTS } from '../data/products';

function Open() {
  const { open } = useCart();
  return <button onClick={open}>abrir</button>;
}
const setup = () =>
  renderWithProviders(
    <>
      <ProductCard product={STATIC_PRODUCTS[0]} />
      <Open />
      <CartDrawer />
    </>,
  );

describe('CartDrawer', () => {
  beforeEach(() => localStorage.clear());

  it('agrega al carrito y solo ofrece transferencia y efectivo', () => {
    setup();
    fireEvent.click(screen.getByText('Agregar al carrito'));
    fireEvent.click(screen.getByText('abrir'));
    expect(screen.getByText('Transferencia bancaria')).toBeTruthy();
    expect(screen.getByText('Efectivo')).toBeTruthy();
    expect(screen.queryByText(/tarjeta/i)).toBeNull();
  });

  it('no avanza sin medio de pago ni aceptar las políticas de envío', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    setup();
    fireEvent.click(screen.getByText('Agregar al carrito'));
    fireEvent.click(screen.getByText('abrir'));
    fireEvent.click(screen.getByText('Avanzar y coordinar envío'));
    expect(screen.getByRole('alert').textContent).toMatch(/medio de pago/);
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('avanza a WhatsApp con el pedido cuando todo está completo', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    setup();
    fireEvent.click(screen.getByText('Agregar al carrito'));
    fireEvent.click(screen.getByText('abrir'));
    fireEvent.click(screen.getByLabelText(/Transferencia bancaria/));
    fireEvent.click(screen.getByLabelText(/Entiendo que el envío/));
    const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fill(/Nombre completo/, 'Ana Pérez');
    fill(/^DNI/, '30123456');
    fill(/^Mail/, 'ana@mail.com');
    fill(/^Dirección/, 'Av. Santa Fe 1234, CABA, Buenos Aires');
    fill(/^Celular/, '1155551234');
    fireEvent.click(screen.getByText('Avanzar y coordinar envío'));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(decodeURIComponent(String(openSpy.mock.calls[0][0]))).toContain('Transferencia bancaria');
  });
});
