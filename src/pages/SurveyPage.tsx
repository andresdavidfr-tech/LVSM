import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Send, Star } from 'lucide-react';
import { COMO_CONOCIO, ENCUESTA_VACIA, enviarEncuesta, type RespuestaEncuesta } from '../lib/encuesta';

// Página OCULTA: no figura en el menú ni en el pie, y le pide a Google que no la indexe
// (meta robots acá + header X-Robots-Tag en vercel.json). Se llega con el link del mail de posventa.
// Acepta datos opcionales en el link para que el cliente no los tenga que escribir:
//   /encuesta?nombre=Ana&pieza=Neverfull%20MM&mail=ana@mail.com
export const SURVEY_PATH = '/encuesta';

const input =
  'w-full bg-transparent border-b border-brand-ink/20 py-3 focus:border-brand-gold outline-none transition-colors font-light';

function Pregunta({ titulo, ayuda, req, children }: { titulo: string; ayuda?: string; req?: boolean; children: ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-base font-serif">
        {titulo}
        {req && ' *'}
      </legend>
      {ayuda && <p className="text-xs text-brand-ink/50 -mt-1">{ayuda}</p>}
      {children}
    </fieldset>
  );
}

function Estrellas({ nombre, valor, onChange }: { nombre: string; valor: number | null; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-2" role="radiogroup" aria-label={nombre}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${nombre}: ${n} de 5`}
          onClick={() => onChange(n)}
          className="p-1"
        >
          <Star size={30} className={valor != null && n <= valor ? 'fill-brand-gold text-brand-gold' : 'text-brand-ink/25'} />
        </button>
      ))}
    </div>
  );
}

export function SurveyPage() {
  const [params] = useSearchParams();
  const [r, setR] = useState<RespuestaEncuesta>(() => ({
    ...ENCUESTA_VACIA,
    nombre: params.get('nombre') ?? '',
    pieza: params.get('pieza') ?? '',
    mail: params.get('mail') ?? '',
  }));
  const [sinEnvio, setSinEnvio] = useState(false);
  const [estado, setEstado] = useState<'idle' | 'loading' | 'ok'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Encuesta de tu compra | LVSM';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const set = <K extends keyof RespuestaEncuesta>(k: K, v: RespuestaEncuesta[K]) => setR((p) => ({ ...p, [k]: v }));

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEstado('loading');
    setError(null);
    const err = await enviarEncuesta({ ...r, entrega: sinEnvio ? null : r.entrega });
    if (err) {
      setError(err);
      setEstado('idle');
    } else {
      setEstado('ok');
    }
  };

  if (estado === 'ok') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32 text-center" role="status">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-3xl font-serif mb-4">¡Gracias por tu opinión!</h1>
        <p className="text-brand-ink/60">Nos ayuda muchísimo a seguir mejorando. Gracias por confiar en LVSM.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32">
      <h1 className="text-4xl md:text-5xl font-serif mb-6">¿Cómo fue tu compra?</h1>
      <p className="text-brand-ink/70 leading-relaxed mb-12">
        {r.nombre ? `${r.nombre}, g` : 'G'}racias por elegir LVSM. Son 8 preguntas cortas, te lleva menos de 2 minutos.
        Las marcadas con * son obligatorias.
      </p>

      <form onSubmit={enviar} className="space-y-10">
        <Pregunta titulo="1. En general, ¿qué tan conforme quedaste con tu compra?" ayuda="1 = nada conforme, 5 = muy conforme" req>
          <Estrellas nombre="Conformidad general" valor={r.conformidad} onChange={(n) => set('conformidad', n)} />
        </Pregunta>

        <Pregunta titulo="2. ¿Cómo fue la atención?" ayuda="Rapidez para responder, claridad y trato" req>
          <Estrellas nombre="Atención" valor={r.atencion} onChange={(n) => set('atencion', n)} />
        </Pregunta>

        <Pregunta titulo="3. ¿La pieza llegó tal cual se describió y se vio en las fotos?" req>
          <Estrellas nombre="Pieza como se describió" valor={r.estado_pieza} onChange={(n) => set('estado_pieza', n)} />
        </Pregunta>

        <Pregunta titulo="4. ¿Cómo fue el envío o la entrega?" ayuda="Tiempo de entrega y embalaje">
          {!sinEnvio && <Estrellas nombre="Envío o entrega" valor={r.entrega} onChange={(n) => set('entrega', n)} />}
          <label className="flex items-center gap-2 text-sm text-brand-ink/70">
            <input type="checkbox" checked={sinEnvio} onChange={(e) => setSinEnvio(e.target.checked)} />
            No aplica, la retiré en persona
          </label>
        </Pregunta>

        <Pregunta titulo="5. Del 0 al 10, ¿qué tan probable es que recomiendes LVSM a un amigo o amiga?" req>
          <div className="grid grid-cols-11 gap-1" role="radiogroup" aria-label="Recomendaría">
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={r.recomendacion === n}
                aria-label={`Recomendaría: ${n}`}
                onClick={() => set('recomendacion', n)}
                className={`py-2 text-sm rounded border transition-colors ${
                  r.recomendacion === n ? 'bg-brand-ink text-brand-paper border-brand-ink' : 'border-brand-ink/20 hover:border-brand-ink'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-brand-ink/50">
            <span>Nada probable</span>
            <span>Muy probable</span>
          </div>
        </Pregunta>

        <Pregunta titulo="6. ¿Cómo nos conociste?">
          <select className={`${input} appearance-none`} value={r.como_conocio} onChange={(e) => set('como_conocio', e.target.value)} aria-label="Cómo nos conociste">
            <option value="">Elegí una opción</option>
            {COMO_CONOCIO.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Pregunta>

        <Pregunta titulo="7. ¿Qué fue lo que más te gustó?">
          <textarea rows={3} className={`${input} resize-none`} value={r.gusto} onChange={(e) => set('gusto', e.target.value)} aria-label="Lo que más te gustó" />
          <label className="flex items-center gap-2 text-sm text-brand-ink/70">
            <input type="checkbox" checked={r.publicar} onChange={(e) => set('publicar', e.target.checked)} />
            Pueden publicar mi comentario (solo con mi nombre de pila)
          </label>
        </Pregunta>

        <Pregunta titulo="8. ¿Qué podríamos mejorar?">
          <textarea rows={3} className={`${input} resize-none`} value={r.mejorar} onChange={(e) => set('mejorar', e.target.value)} aria-label="Qué podríamos mejorar" />
        </Pregunta>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-widest font-bold opacity-50">Tu nombre</span>
            <input className={input} value={r.nombre} onChange={(e) => set('nombre', e.target.value)} autoComplete="given-name" />
          </label>
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-widest font-bold opacity-50">Tu email</span>
            <input type="email" className={input} value={r.mail} onChange={(e) => set('mail', e.target.value)} autoComplete="email" />
          </label>
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-widest font-bold opacity-50">Pieza que compraste</span>
            <input className={input} value={r.pieza} onChange={(e) => set('pieza', e.target.value)} />
          </label>
        </div>

        {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}

        <button
          disabled={estado === 'loading'}
          type="submit"
          className="w-full bg-brand-ink text-brand-paper py-4 rounded-full text-xs uppercase tracking-widest hover:bg-brand-accent transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {estado === 'loading' ? <Loader2 className="animate-spin" size={18} /> : <>Enviar encuesta <Send size={16} /></>}
        </button>
      </form>
    </div>
  );
}
