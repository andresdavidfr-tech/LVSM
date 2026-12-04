import type { Product } from '../data/products';
import { formatPrice } from './format';

// Medios de pago habilitados en el carrito. Son solo dos, a propósito: no hay
// pago online. El pago se coordina con el equipo de LVSM por WhatsApp.
export const PAYMENT_METHODS = [
  {
    id: 'transferencia',
    label: 'Transferencia bancaria',
    hint: 'Te pasamos los datos de la cuenta por WhatsApp.',
  },
  {
    id: 'efectivo',
    label: 'Efectivo',
    hint: 'Coordinamos con vos cómo y dónde se realiza el pago.',
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id'];

export const paymentLabel = (id: PaymentMethodId): string =>
  PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;

export interface CartTotal {
  /** Suma de las piezas con precio. */
  total: number;
  /** true si alguna pieza del carrito está en "Consultar" (sin precio publicado). */
  hasUnpriced: boolean;
}

export function cartTotal(products: Product[]): CartTotal {
  let total = 0;
  let hasUnpriced = false;
  for (const p of products) {
    if (p.priceNumber == null) hasUnpriced = true;
    else total += p.priceNumber;
  }
  return { total, hasUnpriced };
}

/** Texto del total para mostrar: si falta algún precio, no se inventa uno. */
export function cartTotalLabel(products: Product[]): string {
  const { total, hasUnpriced } = cartTotal(products);
  if (products.length === 0) return formatPrice(0);
  if (hasUnpriced) return total > 0 ? `${formatPrice(total)} + piezas a confirmar` : 'A confirmar';
  return formatPrice(total);
}

export interface Customer {
  name: string;
  dni: string;
  email: string;
  address: string;
  phone: string;
}

export const EMPTY_CUSTOMER: Customer = { name: '', dni: '', email: '', address: '', phone: '' };

/** Valida los 5 datos obligatorios. Devuelve el mensaje de error o null si está todo bien. */
export function validateCustomer(c: Customer): string | null {
  if (c.name.trim().split(/\s+/).filter(Boolean).length < 2) return 'Ingresá tu nombre completo (nombre y apellido).';
  if (!/^\d{7,8}$/.test(c.dni.replace(/[.\s]/g, ''))) return 'Ingresá un DNI válido (7 u 8 números).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) return 'Ingresá un mail válido.';
  if (c.address.trim().length < 6) return 'Ingresá tu dirección completa (calle, número, localidad y provincia).';
  if (c.phone.replace(/\D/g, '').length < 8) return 'Ingresá un celular válido, con código de área.';
  return null;
}

export interface OrderInput {
  products: Product[];
  paymentMethod: PaymentMethodId;
  customer: Customer;
}

/** Mensaje de WhatsApp con el pedido completo, listo para que el equipo continúe. */
export function buildOrderMessage({ products, paymentMethod, customer }: OrderInput): string {
  const lines = products.map(
    (p, i) => `${i + 1}. ${p.brand} ${p.name} (${p.condition}) — ${formatPrice(p.priceNumber)}`,
  );
  return [
    'Hola LVSM! Quiero avanzar con este pedido:',
    '',
    ...lines,
    '',
    `Total: ${cartTotalLabel(products)}`,
    `Medio de pago: ${paymentLabel(paymentMethod)}`,
    'Envío: a coordinar conforme a las políticas de envío.',
    '',
    'Mis datos:',
    `Nombre completo: ${customer.name.trim()}`,
    `DNI: ${customer.dni.replace(/[.\s]/g, '')}`,
    `Mail: ${customer.email.trim()}`,
    `Dirección: ${customer.address.trim()}`,
    `Celular: ${customer.phone.trim()}`,
  ].join('\n');
}
