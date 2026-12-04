import { describe, it, expect } from 'vitest';
import { STATIC_PRODUCTS, type Product } from '../data/products';
import { PAYMENT_METHODS, buildOrderMessage, cartTotal, cartTotalLabel, validateCustomer } from './cart';

const customer = { name: ' Ana Pérez ', dni: '30.123.456', email: 'ana@mail.com', address: 'Av. Santa Fe 1234, CABA, Buenos Aires', phone: '11 5555 1234' };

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
    const msg = buildOrderMessage({ products: [unpriced], paymentMethod: 'efectivo', customer });
    expect(msg).toContain(unpriced.name);
    expect(msg).toContain('Efectivo');
    expect(msg).toContain('políticas de envío');
    expect(msg).toContain('Nombre completo: Ana Pérez');
    expect(msg).toContain('DNI: 30123456');
    expect(msg).toContain('Mail: ana@mail.com');
    expect(msg).toContain('Dirección: Av. Santa Fe 1234');
    expect(msg).toContain('Celular: 11 5555 1234');
  });
  it('valida los 5 datos obligatorios', () => {
    expect(validateCustomer(customer)).toBeNull();
    expect(validateCustomer({ ...customer, name: 'Ana' })).toMatch(/nombre completo/);
    expect(validateCustomer({ ...customer, dni: '123' })).toMatch(/DNI/);
    expect(validateCustomer({ ...customer, email: 'ana@' })).toMatch(/mail/);
    expect(validateCustomer({ ...customer, address: 'x' })).toMatch(/dirección/);
    expect(validateCustomer({ ...customer, phone: '12' })).toMatch(/celular/);
  });
});
