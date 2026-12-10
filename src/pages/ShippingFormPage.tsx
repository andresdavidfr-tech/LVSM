import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2, Loader2, Send, MessageCircle } from 'lucide-react';
import { EMPRESAS, ENVIO_VACIO, PROVINCIAS, enviarDatosEnvio, type DatosEnvio } from '../lib/envioForm';
import { wa } from '../lib/whatsapp';

// Página OCULTA: no figura en el menú ni en el pie, y le pide a Google que no la indexe
// (meta robots acá + header X-Robots-Tag en vercel.json). Se llega solo con el link directo.
export const SHIPPING_FORM_PATH = '/formulario-envio';

const input =
  'w-full bg-transparent border-b border-brand-ink/20 py-3 focus:border-brand-gold outline-none transition-colors font-light';

function Campo({ label, req, children, className = '' }: { label: string; req?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={`block space-y-2 ${className}`}>
      <span className="text-xs uppercase tracking-widest font-bold opacity-50">
        {label}
        {req && ' *'}
      </span>
      {children}
    </label>
  );
}

export function ShippingFormPage() {
  const [d, setD] = useState<DatosEnvio>(ENVIO_VACIO);
  const [estado, setEstado] = useState<'idle' | 'loading' | 'ok'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Datos de envío | LVSM';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const f = (k: keyof DatosEnvio) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setD({ ...d, [k]: e.target.value });

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEstado('loading');
    setError(null);
    const err = await enviarDatosEnvio(d);
    if (err) {
      setError(err);
      setEstado('idle');
    } else {
      setEstado('ok');
      setD(ENVIO_VACIO);
    }
  };

  const domicilio = d.tipo_entrega === 'Domicilio';
  const sucursal = d.tipo_entrega === 'Sucursal';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32">
      <h1 className="text-4xl md:text-5xl font-serif mb-6">Datos de envío</h1>
      <p className="text-brand-ink/70 leading-relaxed mb-12">
        Completá tus datos para que preparemos el envío de tu compra. Los campos con * son obligatorios.
      </p>

      {estado === 'ok' ? (
        <div className="text-center py-12" role="status">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-serif mb-4">¡Gracias por confiar en LVSM!</h2>
          <p className="text-lg mb-2">Recibimos tus datos.</p>
          <p className="text-brand-ink/60 mb-8">
            Te vamos a escribir para confirmar el costo y, cuando despachemos, te mandamos el código de seguimiento.
          </p>
          <button onClick={() => setEstado('idle')} className="text-xs uppercase tracking-widest font-bold border-b border-brand-ink pb-1">
            Cargar otro envío
          </button>
        </div>
      ) : (
        <form onSubmit={enviar} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Campo label="Nombre" req><input required className={input} value={d.nombre} onChange={f('nombre')} autoComplete="given-name" /></Campo>
            <Campo label="Apellido" req><input required className={input} value={d.apellido} onChange={f('apellido')} autoComplete="family-name" /></Campo>
            <Campo label="DNI" req><input required inputMode="numeric" className={input} value={d.dni} onChange={f('dni')} /></Campo>
            <Campo label="Celular" req>
              <input required type="tel" placeholder="Ej: 11 2345-6789" className={input} value={d.telefono} onChange={f('telefono')} autoComplete="tel" />
            </Campo>
            <Campo label="Email" className="sm:col-span-2">
              <input type="email" className={input} value={d.mail} onChange={f('mail')} autoComplete="email" />
            </Campo>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Campo label="¿Dónde lo recibís?" req>
              <select required className={`${input} appearance-none`} value={d.tipo_entrega} onChange={f('tipo_entrega')}>
                <option value="">Elegí una opción</option>
                <option value="Domicilio">En mi domicilio</option>
                <option value="Sucursal">Retiro en sucursal del correo</option>
              </select>
            </Campo>
            <Campo label="Empresa preferida">
              <select className={`${input} appearance-none`} value={d.empresa} onChange={f('empresa')}>
                <option value="">Elegí una opción</option>
                {EMPRESAS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </Campo>
          </div>

          {domicilio && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              <Campo label="Calle" req className="col-span-2"><input required className={input} value={d.calle} onChange={f('calle')} autoComplete="address-line1" /></Campo>
              <Campo label="Número" req><input required className={input} value={d.altura} onChange={f('altura')} /></Campo>
              <Campo label="Piso"><input className={input} value={d.piso} onChange={f('piso')} /></Campo>
              <Campo label="Depto"><input className={input} value={d.depto} onChange={f('depto')} /></Campo>
              <Campo label="Entre calles / referencias" className="col-span-2 sm:col-span-3">
                <input className={input} value={d.referencias} onChange={f('referencias')} />
              </Campo>
            </div>
          )}

          {sucursal && (
            <Campo label="Sucursal donde retirás" req>
              <input required placeholder="Ej: Andreani San Miguel, Av. Pres. Perón 1234" className={input} value={d.sucursal} onChange={f('sucursal')} />
            </Campo>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Campo label="Provincia" req>
              <select required className={`${input} appearance-none`} value={d.provincia} onChange={f('provincia')}>
                <option value="">Elegí</option>
                {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Campo>
            <Campo label="Localidad" req><input required className={input} value={d.localidad} onChange={f('localidad')} autoComplete="address-level2" /></Campo>
            <Campo label="Código postal"><input className={input} value={d.codigo_postal} onChange={f('codigo_postal')} autoComplete="postal-code" /></Campo>
          </div>

          <Campo label="Pieza que compraste">
            <input placeholder="Ej: Louis Vuitton Neverfull MM" className={input} value={d.pieza} onChange={f('pieza')} />
          </Campo>
          <Campo label="Comentarios">
            <textarea rows={3} className={`${input} resize-none`} value={d.notas} onChange={f('notas')} placeholder="Horarios para recibir, aclaraciones, etc." />
          </Campo>

          {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}

          <button
            disabled={estado === 'loading'}
            type="submit"
            className="w-full bg-brand-ink text-brand-paper py-4 rounded-full text-xs uppercase tracking-widest hover:bg-brand-accent transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {estado === 'loading' ? <Loader2 className="animate-spin" size={18} /> : <>Enviar datos <Send size={16} /></>}
          </button>
        </form>
      )}

      <a
        href={wa('Hola! Tengo una consulta sobre los datos de envío.')}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-12 inline-flex items-center gap-2 text-sm underline hover:text-brand-accent"
      >
        ¿Dudas? Escribinos por WhatsApp <MessageCircle size={16} />
      </a>
    </div>
  );
}
