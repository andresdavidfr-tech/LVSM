// Encuesta de calidad posventa (página oculta /encuesta).
// Las respuestas van a Supabase (función SQL public.encuesta_formulario → tabla bot_encuestas) y de ahí
// al Excel "ENCUESTAS POSVENTA - LVSM" de OneDrive (al instante si está la clave, si no con la tarea programada).
// La clave de abajo es la "publicable" de Supabase: es pública a propósito y solo deja llamar a esa función.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://sjmonwkuwpacezkqgmmd.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_5rEWiEC8b9g7en4J4MyeaA_yOZoM1sM';

export type RespuestaEncuesta = {
  nombre: string;
  mail: string;
  pieza: string;
  conformidad: number | null;
  atencion: number | null;
  estado_pieza: number | null;
  entrega: number | null; // null = no aplica (retiró en persona)
  recomendacion: number | null;
  como_conocio: string;
  gusto: string;
  mejorar: string;
  publicar: boolean;
};

export const ENCUESTA_VACIA: RespuestaEncuesta = {
  nombre: '', mail: '', pieza: '', conformidad: null, atencion: null, estado_pieza: null, entrega: null,
  recomendacion: null, como_conocio: '', gusto: '', mejorar: '', publicar: false,
};

export const COMO_CONOCIO = ['Instagram', 'Recomendación de alguien', 'Google', 'La web', 'Ya era cliente', 'Otro'];

const MENSAJES: Record<string, string> = {
  faltan: 'Faltan respuestas obligatorias. Revisá las preguntas marcadas con *.',
  limite: 'Ya recibimos varias respuestas con este mail en la última hora. ¡Gracias!',
};

// Devuelve null si salió bien, o el texto del error para mostrar.
export async function enviarEncuesta(r: RespuestaEncuesta): Promise<string | null> {
  if (r.conformidad == null || r.atencion == null || r.estado_pieza == null || r.recomendacion == null) {
    return MENSAJES.faltan;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/encuesta_formulario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ datos: { ...r, entrega: r.entrega ?? '' } }),
    });
    if (!res.ok) return 'No pudimos enviar la encuesta. Probá de nuevo en un rato.';
    const out = (await res.json()) as { ok: boolean; error?: string };
    return out.ok ? null : (MENSAJES[out.error ?? ''] ?? 'Revisá las respuestas e intentá de nuevo.');
  } catch {
    return 'No pudimos enviar la encuesta. Revisá tu conexión y probá de nuevo.';
  }
}
