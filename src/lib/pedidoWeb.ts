// Aviso de compra: cuando alguien avanza con el carrito, el pedido se guarda en Supabase
// (función SQL public.pedido_web → tabla bot_pedidos_web) y LVSM recibe un mail al instante
// en holalvsm@gmail.com con todos los datos. Se manda "de fondo": si falla, el cliente igual
// sigue a WhatsApp con su pedido, así que nunca se pierde la venta.
// La clave de abajo es la "publicable" de Supabase: es pública a propósito y solo deja llamar a esa función.
import type { Product } from '../data/products';
import { formatPrice } from './format';
import { cartTotalLabel, paymentLabel, type Customer, type PaymentMethodId } from './cart';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://sjmonwkuwpacezkqgmmd.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_5rEWiEC8b9g7en4J4MyeaA_yOZoM1sM';
const SITE = 'https://www.lvsm.com.ar';

export function buildPedido(products: Product[], paymentMethod: PaymentMethodId, customer: Customer) {
  return {
    cliente: {
      nombre: customer.name.trim(),
      dni: customer.dni.replace(/[.\s]/g, ''),
      mail: customer.email.trim(),
      direccion: customer.address.trim(),
      celular: customer.phone.trim(),
    },
    pago: paymentLabel(paymentMethod),
    total: cartTotalLabel(products),
    piezas: products.map((p) => ({
      marca: p.brand,
      nombre: p.name,
      estado: p.condition,
      precio: formatPrice(p.priceNumber),
      link: `${SITE}/producto/${p.slug}`,
    })),
  };
}

/** Avisa el pedido a LVSM. No espera ni muestra errores: el WhatsApp ya lleva el pedido igual. */
export function avisarPedido(products: Product[], paymentMethod: PaymentMethodId, customer: Customer): void {
  try {
    void fetch(`${SUPABASE_URL}/rest/v1/rpc/pedido_web`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ datos: buildPedido(products, paymentMethod, customer) }),
      keepalive: true, // que llegue aunque el navegador cambie de pestaña a WhatsApp
    }).catch(() => undefined);
  } catch {
    /* sin conexión: el pedido igual viaja por WhatsApp */
  }
}
