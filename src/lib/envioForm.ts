// Formulario de datos de envío (página oculta /formulario-envio).
// Los datos van a Supabase (función SQL public.envio_formulario → tabla bot_envios), la misma tabla
// donde Flor anota los envíos de WhatsApp. Una tarea programada los copia al Excel "Envíos LVSM" de OneDrive.
// La clave de abajo es la "publicable" de Supabase: es pública a propósito y solo deja llamar a esa función.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://sjmonwkuwpacezkqgmmd.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_5rEWiEC8b9g7en4J4MyeaA_yOZoM1sM';

export type DatosEnvio = {
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  mail: string;
  tipo_entrega: '' | 'Domicilio' | 'Sucursal';
  empresa: string;
  calle: string;
  altura: string;
  piso: string;
  depto: string;
  referencias: string;
  codigo_postal: string;
  localidad: string;
  provincia: string;
  sucursal: string;
  pieza: string;
  notas: string;
};

export const ENVIO_VACIO: DatosEnvio = {
  nombre: '', apellido: '', dni: '', telefono: '', mail: '', tipo_entrega: '', empresa: '', calle: '', altura: '',
  piso: '', depto: '', referencias: '', codigo_postal: '', localidad: '', provincia: '', sucursal: '', pieza: '', notas: '',
};

export const PROVINCIAS = [
  'CABA', 'Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy',
  'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz',
  'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán',
];

export const EMPRESAS = ['Andreani', 'Correo Argentino', 'Moto (CABA y GBA)', 'Me da igual'];

const MENSAJES: Record<string, string> = {
  faltan: 'Faltan datos obligatorios. Revisá los campos marcados con *.',
  telefono: 'Revisá el celular: tiene que tener código de área y número.',
  limite: 'Ya recibimos varios envíos con estos datos en la última hora. Si necesitás corregir algo, escribinos por WhatsApp.',
};

// Devuelve null si salió bien, o el texto del error para mostrar.
export async function enviarDatosEnvio(d: DatosEnvio): Promise<string | null> {
  const datos: Record<string, string> = { ...d };
  if (d.tipo_entrega === 'Sucursal') {
    for (const k of ['calle', 'altura', 'piso', 'depto']) delete datos[k];
  } else {
    delete datos.sucursal;
  }
  if (datos.empresa === 'Me da igual') delete datos.empresa;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/envio_formulario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ datos }),
    });
    if (!r.ok) return 'No pudimos enviar el formulario. Probá de nuevo en un rato o escribinos por WhatsApp.';
    const res = (await r.json()) as { ok: boolean; error?: string };
    return res.ok ? null : (MENSAJES[res.error ?? ''] ?? 'Revisá los datos e intentá de nuevo.');
  } catch {
    return 'No pudimos enviar el formulario. Revisá tu conexión y probá de nuevo.';
  }
}
