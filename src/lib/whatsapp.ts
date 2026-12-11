// Canal de conversión principal de LVSM (venta personalizada por WhatsApp).
export const WHATSAPP_PHONE = '5491125489533';

export const wa = (text: string) =>
  `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;

// Celular personal de Flor (persona real del equipo): ahí se deriva al cliente cuando
// confirma una compra en el carrito, para cerrar la venta con una persona.
export const WHATSAPP_VENTAS = '5491169577697';

export const waVentas = (text: string) =>
  `https://wa.me/${WHATSAPP_VENTAS}?text=${encodeURIComponent(text)}`;

// Mensaje pre-cargado con contexto del producto (marca, modelo y estado) para
// reducir fricción y darle a la vendedora todo lo necesario para cerrar.
export const waProduct = (p: { brand: string; name: string; condition: string }) =>
  wa(`Hola! Me interesa la ${p.brand} ${p.name} (estado: ${p.condition}). ¿Sigue disponible y cómo continúo la compra?`);
