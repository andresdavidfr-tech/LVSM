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

export interface OrderInput {
  products: Product[];
  paymentMethod: PaymentMethodId;
  name: string;
}

/** Mensaje de WhatsApp con el pedido completo, listo para que el equipo continúe. */
export function buildOrderMessage({ products, paymentMethod, name }: OrderInput): string {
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
    `Nombre: ${name.trim()}`,
  ].join('\n');
}
