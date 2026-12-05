import { useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { ANDREANI_QUOTE_URL, SHIPPING_INTRO, SHIPPING_SECTIONS } from '../data/shippingPolicy';
import { wa } from '../lib/whatsapp';

export function ShippingPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Política de envíos | LVSM';
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-32">
      <h1 className="text-4xl md:text-5xl font-serif mb-6">Política de envíos</h1>
      <p className="text-brand-ink/70 leading-relaxed mb-12">{SHIPPING_INTRO}</p>

      {SHIPPING_SECTIONS.map((s) => (
        <section key={s.title} className="mb-10">
          <h2 className="text-2xl font-serif mb-4">{s.title}</h2>
          {s.paragraphs?.map((p) => (
            <p key={p} className="text-brand-ink/70 leading-relaxed mb-3">{p}</p>
          ))}
          {s.bullets && (
            <ul className="list-disc pl-6 space-y-2 text-brand-ink/70 leading-relaxed">
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          {s.title.startsWith('3.') && (
            <p className="mt-3">
              <a href={ANDREANI_QUOTE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-accent">
                Cotizá tu envío en Andreani
              </a>
              <span className="text-brand-ink/60"> (el costo de Correo Argentino es muy similar).</span>
            </p>
          )}
        </section>
      ))}

      <a
        href={wa('Hola! Tengo una consulta sobre el envío de mi compra.')}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 bg-brand-ink text-brand-paper px-8 py-4 rounded-full text-sm uppercase tracking-widest hover:bg-brand-accent transition-colors"
      >
        ¿Dudas sobre el envío? Escribinos <MessageCircle size={18} />
      </a>
    </div>
  );
}
