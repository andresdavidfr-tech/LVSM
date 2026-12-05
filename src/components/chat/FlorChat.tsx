import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Camera, ChevronDown } from 'lucide-react';
import { wa } from '../../lib/whatsapp';
import { track } from '../../lib/analytics';
import {
  guardarCharla,
  leerCharla,
  partirLinks,
  preguntarAFlor,
  prepararFoto,
  type MensajeFlor,
} from '../../lib/flor';

<<<<<<< HEAD
=======
const BIENVENIDA: MensajeFlor = {
  de: 'flor',
  texto: '¡Hola! Soy Flor de LVSM 🌷 ¿En qué te puedo ayudar? Preguntame por piezas en stock, precios, envíos o cómo dejar una pieza en consignación.',
};
>>>>>>> 53b30a794f4fcd2e86a6d0fe016ccdbdb3a08577

function Texto({ texto }: { texto: string }) {
  return (
    <>
      {partirLinks(texto).map((p, i) =>
        p.link ? (
          <a key={i} href={p.link} target="_blank" rel="noopener noreferrer" className="underline break-all">
            {p.link.includes('wa.me') ? 'WhatsApp de LVSM' : p.link.includes('instagram.com') ? '@lv_sanmiguel' : p.texto}
          </a>
        ) : (
          <span key={i}>{p.texto}</span>
        ),
      )}
    </>
  );
}

// Burbuja de chat con Flor, la asistente de LVSM (la misma del WhatsApp).
export function FlorChat() {
  const [abierto, setAbierto] = useState(false);
  const [charla, setCharla] = useState<MensajeFlor[]>(() => leerCharla());
  const [texto, setTexto] = useState('');
  const [esperando, setEsperando] = useState(false);
  const fondo = useRef<HTMLDivElement>(null);
  const archivo = useRef<HTMLInputElement>(null);

  useEffect(() => guardarCharla(charla), [charla]);
  useEffect(() => {
    fondo.current?.scrollIntoView?.({ block: 'end' });
  }, [charla, esperando, abierto]);

  async function mandar(mensaje: string, foto?: { mime: string; data: string; vista: string }) {
    if (esperando || (!mensaje.trim() && !foto)) return;
    setCharla((c) => [...c, { de: 'cliente', texto: mensaje.trim(), imagen: foto?.vista }]);
    setTexto('');
    setEsperando(true);
    track('flor_chat_message', { foto: !!foto });
    const { respuesta, fotos } = await preguntarAFlor(mensaje.trim(), foto ? { mime: foto.mime, data: foto.data } : null);
    setCharla((c) => [...c, { de: 'flor', texto: respuesta, fotos }]);
    setEsperando(false);
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    void mandar(texto);
  }

  async function elegirFoto(f?: File) {
    if (!f) return;
    try {
      await mandar(texto, await prepararFoto(f));
    } catch {
      setCharla((c) => [...c, { de: 'flor', texto: 'No pude abrir esa foto. ¿Probás con otra?' }]);
    }
    if (archivo.current) archivo.current.value = '';
  }

<<<<<<< HEAD
  const mensajes = charla;
=======
  const mensajes = [BIENVENIDA, ...charla];
>>>>>>> 53b30a794f4fcd2e86a6d0fe016ccdbdb3a08577

  return (
    <>
      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            role="dialog"
            aria-label="Chat con Flor de LVSM"
            style={{ transformOrigin: 'bottom right' }}
            className="fixed z-[90] bottom-20 right-3 sm:bottom-28 sm:right-8 w-[min(340px,calc(100vw-1.5rem))] sm:w-[380px] h-[min(460px,calc(100dvh-7rem))] sm:h-[560px] bg-brand-paper rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-brand-ink/10"
          >
            <div className="bg-brand-ink text-brand-paper px-4 py-3 sm:px-5 sm:py-4 flex items-center justify-between">
              <div>
                <p className="font-serif text-lg sm:text-xl leading-tight">Flor de LVSM</p>
                <p className="text-xs opacity-70">Asistente virtual<span className="hidden sm:inline"> · responde al instante</span></p>
              </div>
              <button onClick={() => setAbierto(false)} aria-label="Minimizar chat" className="p-2 rounded-full hover:bg-white/10">
                <ChevronDown size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4 sm:py-4 space-y-3">
<<<<<<< HEAD
              {mensajes.length === 0 && (
                <p className="text-center text-sm text-brand-ink/50 px-4 pt-6">
                  Escribile a Flor tu consulta: piezas en stock, precios, envíos o consignación. Responde igual que por WhatsApp.
                </p>
              )}
=======
>>>>>>> 53b30a794f4fcd2e86a6d0fe016ccdbdb3a08577
              {mensajes.map((m, i) => (
                <div key={i} className={m.de === 'cliente' ? 'flex justify-end' : 'flex justify-start'}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                      m.de === 'cliente' ? 'bg-brand-accent text-white rounded-br-sm' : 'bg-white text-brand-ink rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {m.imagen && <img src={m.imagen} alt="Foto enviada" className="rounded-xl mb-2 max-h-48 object-cover" />}
                    {m.texto && <Texto texto={m.texto} />}
                    {m.fotos?.map((f) => (
                      <img key={f} src={f} alt="Foto de la pieza" loading="lazy" className="rounded-xl mt-2 max-h-56 object-cover" />
                    ))}
                  </div>
                </div>
              ))}
              {esperando && (
                <div className="flex justify-start" aria-live="polite">
                  <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm text-sm text-brand-ink/60">Flor está escribiendo…</div>
                </div>
              )}
              <div ref={fondo} />
            </div>

            <form onSubmit={enviar} className="border-t border-brand-ink/10 p-3 flex items-end gap-2 bg-white">
              <input
                ref={archivo}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void elegirFoto(e.target.files?.[0])}
                data-testid="flor-foto"
              />
              <button
                type="button"
                onClick={() => archivo.current?.click()}
                disabled={esperando}
                aria-label="Mandar una foto"
                className="p-2.5 rounded-full text-brand-ink/60 hover:bg-brand-ink/5 disabled:opacity-40"
              >
                <Camera size={22} />
              </button>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void mandar(texto);
                  }
                }}
                rows={1}
                maxLength={1500}
                placeholder="Escribí tu consulta…"
                aria-label="Tu mensaje"
                className="flex-1 resize-none rounded-2xl border border-brand-ink/15 px-4 py-2.5 text-sm focus:outline-none focus:border-brand-accent max-h-28"
              />
              <button
                type="submit"
                disabled={esperando || !texto.trim()}
                aria-label="Enviar"
                className="p-2.5 rounded-full bg-brand-accent text-white disabled:opacity-40"
              >
                <Send size={20} />
              </button>
            </form>
            <a
              href={wa('Hola! Quisiera más información sobre LVSM.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('contact_whatsapp', { where: 'flor_chat' })}
              className="text-center text-xs py-2 bg-white text-brand-ink/60 hover:text-brand-ink border-t border-brand-ink/5"
            >
              ¿Preferís WhatsApp? Escribinos acá
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => {
          setAbierto((a) => !a);
          if (!abierto) track('flor_chat_open');
        }}
        aria-label={abierto ? 'Cerrar chat con Flor' : 'Chatear con Flor de LVSM'}
        className="fixed bottom-4 right-3 sm:bottom-8 sm:right-8 z-[95] bg-brand-ink text-brand-paper p-3 sm:p-4 rounded-full shadow-2xl hover:scale-110 transition-transform"
      >
        {abierto ? <X className="w-6 h-6 sm:w-8 sm:h-8" /> : <MessageCircle className="w-6 h-6 sm:w-8 sm:h-8" />}
      </button>
    </>
  );
}
