// Política de envíos de LVSM. Es el ÚNICO lugar donde vive: el carrito muestra
// el resumen (SHIPPING_POLICY_POINTS) y la página /envios muestra el texto completo.
// Fuente: documento "Política de Envíos" de LVSM.
export const ANDREANI_QUOTE_URL = 'https://www.andreani.com/?tab=cotizar-envio';

export const SHIPPING_INTRO =
  'En LVSM sabemos que cada cartera de lujo es una pieza única, especial y con una historia que merece ser continuada. Por eso garantizamos una logística segura y rápida para que tu compra llegue en perfectas condiciones a cualquier punto del país.';

export interface PolicySection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const SHIPPING_SECTIONS: PolicySection[] = [
  {
    title: '1. Cobertura y métodos de envío',
    paragraphs: [
      'Realizamos envíos a todo el territorio de la República Argentina, a través de empresas logísticas de confianza y servicios de correo privado con trazabilidad.',
    ],
    bullets: [
      'CABA y GBA (envío express / moto privada): recomendado para mayor seguridad y rapidez en zonas cercanas. Las entregas se coordinan de forma personalizada, idealmente con franjas horarias acordadas previamente.',
      'Resto del país (envío postal): a sucursal o a domicilio, a través de Andreani o Correo Argentino.',
      'Todos los envíos nacionales viajan declarados y con seguro total por el valor de la pieza.',
    ],
  },
  {
    title: '2. Tiempos de despacho y entrega',
    paragraphs: [
      'Procesamiento: una vez verificado y acreditado el pago, la pieza pasa por un último control de calidad y preparación. El tiempo de despacho es de 24 a 48 horas hábiles.',
      'Los plazos pueden extenderse levemente en fechas de alta demanda (Hot Sale, CyberMonday o fiestas de fin de año).',
    ],
    bullets: [
      'CABA y GBA: entre 24 y 48 horas hábiles posteriores al despacho.',
      'Resto del país: entre 3 y 6 días hábiles, según la localidad de destino.',
    ],
  },
  {
    title: '3. Costos de envío',
    paragraphs: [
      'El costo varía según el peso, el volumen, el método elegido (moto o correo) y el destino final. El valor exacto se calcula e informa al coordinar la compra, por la web o por WhatsApp.',
      'Ocasionalmente ofrecemos envío gratis para compras superiores a cierto monto o en fechas especiales; se anuncian en la web o en nuestro Club exclusivo.',
    ],
  },
  {
    title: '4. Seguridad, embalaje y trazabilidad',
    bullets: [
      'Embalaje de lujo y antimanipulación: doble embalaje, fundas especiales y cajas rígidas o materiales resistentes que evitan golpes, humedad o manipulaciones durante el trayecto.',
      'Seguimiento: al despachar te enviamos el número de guía o código de seguimiento para que rastrees tu paquete en tiempo real.',
    ],
  },
  {
    title: '5. Recepción del paquete y control de entrega',
    bullets: [
      'Inspección visual: al recibir el paquete, revisá que la caja o el envoltorio externo no tenga signos de apertura, roturas o daños severos.',
      'Filmación del unboxing (recomendado): grabá un video corto y continuo al abrir el paquete por primera vez. Sirve como comprobante válido ante cualquier inconveniente con la empresa de transporte.',
    ],
  },
  {
    title: '6. Demoras o inconvenientes',
    paragraphs: [
      'Si la empresa de logística no encuentra a nadie en el domicilio, se coordina una segunda visita (según las políticas del correo y si fue solicitada) o el paquete queda en una sucursal cercana para su retiro.',
    ],
  },
];

// Resumen corto que se muestra dentro del carrito.
export const SHIPPING_POLICY_POINTS: string[] = [
  'Enviamos a todo el país, con seguro total por el valor de la pieza.',
  'CABA y GBA: moto privada, 24 a 48 hs hábiles. Resto del país: Andreani o Correo Argentino, 3 a 6 días hábiles.',
  'Se despacha 24 a 48 hs hábiles después de acreditado el pago.',
  'El costo del envío se informa al coordinar la compra.',
];
