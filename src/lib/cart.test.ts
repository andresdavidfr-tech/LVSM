import { describe, it, expect } from 'vitest';
import { STATIC_PRODUCTS, type Product } from '../data/products';
import { PAYMENT_METHODS, buildOrderMessage, cartTotal, cartTotalLabel } from './cart';

const priced = (n: number): Product => ({ ...STATIC_PRODUCTS[0], id: 'p' + n, priceNumber: n });
const unpriced: Product = { ...STATIC_PRODUCTS[0], id: 'u', priceNumber: null };

describe('cart', () => {
  it('solo admite transferencia y efectivo', () => {
    expect(PAYMENT_METHODS.map((m) => m.id)).toEqual(['transferencia', 'efectivo']);
  });
  it('suma solo piezas con precio y marca las que faltan', () => {
    expect(cartTotal([priced(100), priced(50)])).toEqual({ total: 150, hasUnpriced: false });
    expect(cartTotal([priced(100), unpriced])).toEqual({ total: 100, hasUnpriced: true });
  });
  it('no inventa un total si no hay precios', () => {
    expect(cartTotalLabel([unpriced])).toBe('A confirmar');
  });
  it('el mensaje incluye pedido, pago y envío a coordinar', () => {
    const msg = buildOrderMessage({ products: [unpriced], paymentMethod: 'efectivo', name: ' Ana ' });
    expect(msg).toContain(unpriced.name);
    expect(msg).toContain('Efectivo');
    expect(msg).toContain('políticas de envío');
    expect(msg).toContain('Nombre: Ana');
  });
});
