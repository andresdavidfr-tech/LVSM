// Flor: la asistente de LVSM (la misma que atiende el WhatsApp) en el chat de la web.
// El "cerebro" vive en Supabase (función whatsapp-bot, modo ?web=1); acá solo se le manda el mensaje.
export const FLOR_URL =
  import.meta.env.VITE_FLOR_URL ?? 'https://sjmonwkuwpacezkqgmmd.supabase.co/functions/v1/whatsapp-bot?web=1';

export type MensajeFlor = { de: 'cliente' | 'flor'; texto: string; fotos?: string[]; imagen?: string };

const CLAVE_SESION = 'lvsm-flor-sesion';
const CLAVE_CHARLA = 'lvsm-flor-charla';

// Cada visitante tiene un código propio (queda en su navegador) para que Flor recuerde la charla.
export function sesionFlor(): string {
  try {
    let s = localStorage.getItem(CLAVE_SESION);
    if (!s || !/^[A-Za-z0-9-]{8,64}$/.test(s)) {
      s = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(CLAVE_SESION, s);
    }
    return s;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

// La charla se guarda en el navegador para que no se pierda al cambiar de página (sin las fotos, que pesan).
export function leerCharla(): MensajeFlor[] {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE_CHARLA) ?? '[]');
    return Array.isArray(c) ? c : [];
  } catch {
    return [];
  }
}
export function guardarCharla(charla: MensajeFlor[]): void {
  try {
    const liviana = charla.slice(-40).map(({ imagen, ...m }) => (imagen ? { ...m, texto: m.texto || '📷 Foto' } : m));
    localStorage.setItem(CLAVE_CHARLA, JSON.stringify(liviana));
  } catch {
    /* sin espacio: no pasa nada */
  }
}

export const RESPUESTA_ERROR =
  'Uy, no me pude conectar 🙌🏻 Probá de nuevo en un ratito o escribinos por WhatsApp a https://wa.me/5491125489533';

export async function preguntarAFlor(
  texto: string,
  imagen?: { mime: string; data: string } | null,
): Promise<{ respuesta: string; fotos: string[] }> {
  try {
    const r = await fetch(FLOR_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sesion: sesionFlor(), texto, imagen: imagen ?? undefined }),
    });
    if (!r.ok) return { respuesta: RESPUESTA_ERROR, fotos: [] };
    const d = await r.json();
    return { respuesta: String(d?.respuesta || RESPUESTA_ERROR), fotos: Array.isArray(d?.fotos) ? d.fotos : [] };
  } catch {
    return { respuesta: RESPUESTA_ERROR, fotos: [] };
  }
}

// Achica la foto en el navegador (máx. 1280 px, JPEG) para que viaje rápido.
export async function prepararFoto(archivo: File): Promise<{ mime: string; data: string; vista: string }> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise<HTMLImageElement>((ok, mal) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = mal;
      i.src = url;
    });
    const escala = Math.min(1, 1280 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const vista = canvas.toDataURL('image/jpeg', 0.85);
    return { mime: 'image/jpeg', data: vista.split(',')[1], vista };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Parte el texto en pedazos de texto y links, para mostrar los links clickeables.
export function partirLinks(texto: string): { texto: string; link?: string }[] {
  const partes: { texto: string; link?: string }[] = [];
  const re = /(https?:\/\/[^\s)]+[^\s).,;:!?])/g;
  let ultimo = 0;
  for (const m of texto.matchAll(re)) {
    if (m.index! > ultimo) partes.push({ texto: texto.slice(ultimo, m.index) });
    partes.push({ texto: m[0], link: m[0] });
    ultimo = m.index! + m[0].length;
  }
  if (ultimo < texto.length) partes.push({ texto: texto.slice(ultimo) });
  return partes;
}
