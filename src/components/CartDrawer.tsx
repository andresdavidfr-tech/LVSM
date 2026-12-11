import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Banknote, Landmark, Truck } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { SmartImage } from './ui/SmartImage';
import { PriceTag } from './product/PriceTag';
import { resolveImage } from '../lib/images';
import { track } from '../lib/analytics';
import { waVentas } from '../lib/whatsapp';
import { avisarPedido } from '../lib/pedidoWeb';
import { PAYMENT_METHODS, EMPTY_CUSTOMER, buildOrderMessage, cartTotalLabel, validateCustomer, type Customer, type PaymentMethodId } from '../lib/cart';
import { SHIPPING_POLICY_POINTS } from '../data/shippingPolicy';

const FIELDS: {
  key: keyof Customer;
  label: string;
  type: string;
  inputMode?: 'numeric' | 'tel' | 'email' | 'text';
  autoComplete: string;
}[] = [
  { key: 'name', label: 'Nombre completo', type: 'text', autoComplete: 'name' },
  { key: 'dni', label: 'DNI', type: 'text', inputMode: 'numeric', autoComplete: 'off' },
  { key: 'email', label: 'Mail', type: 'email', inputMode: 'email', autoComplete: 'email' },
  { key: 'address', label: 'Dirección (calle, número, localidad y provincia)', type: 'text', autoComplete: 'street-address' },
  { key: 'phone', label: 'Celular (con código de área)', type: 'tel', inputMode: 'tel', autoComplete: 'tel' },
];

export function CartDrawer() {
  const { items, remove, clear, isOpen, close } = useCart();
  const [payment, setPayment] = useState<PaymentMethodId | null>(null);
  // Datos personales: solo viven en memoria y viajan en el mensaje de WhatsApp; no se guardan en el navegador.
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');

  const advance = () => {
    if (!payment) return setError('Elegí un medio de pago: transferencia o efectivo.');
    const invalid = validateCustomer(customer);
    if (invalid) return setError(invalid);
    if (!agree) return setError('Confirmá que el envío se acuerda según las políticas de envío.');
    setError('');
    track('begin_checkout', { items: items.length, payment });
    avisarPedido(items, payment, customer);
    window.open(waVentas(buildOrderMessage({ products: items, paymentMethod: payment, customer })), '_blank', 'noopener,noreferrer');
    clear();
    setCustomer(EMPTY_CUSTOMER);
    setPayment(null);
    setAgree(false);
    close();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Carrito">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="absolute inset-0 bg-brand-ink/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-brand-paper shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-brand-ink/10 flex justify-between items-center">
              <h2 className="text-2xl font-serif">Mi carrito</h2>
              <button onClick={close} className="p-2 hover:bg-brand-ink/5 rounded-full" aria-label="Cerrar carrito">
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag size={44} className="mx-auto mb-4 opacity-20" />
                  <p className="text-brand-ink/60">Tu carrito está vacío.</p>
                </div>
              ) : (
                <>
                  {items.map((p) => (
                    <div key={p.id} className="flex items-center gap-4">
                      <Link to={`/producto/${p.slug}`} onClick={close} className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                        <SmartImage src={resolveImage(p.images[0])} alt={p.images[0].alt} wrapperClassName="w-full h-full" className="w-full h-full object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs uppercase tracking-widest text-brand-accent">{p.brand}</p>
                        <p className="font-serif truncate">{p.name}</p>
                        <PriceTag value={p.priceNumber} className="text-sm opacity-70" />
                      </div>
                      <button onClick={() => remove(p.id)} className="p-2 text-brand-accent hover:bg-brand-accent/10 rounded-full" aria-label={`Quitar ${p.name}`}>
                        <X size={18} />
                      </button>
                    </div>
                  ))}

                  <div className="flex justify-between items-baseline border-t border-brand-ink/10 pt-4">
                    <span className="text-xs uppercase tracking-widest">Total</span>
                    <span className="font-serif text-xl">{cartTotalLabel(items)}</span>
                  </div>

                  <fieldset>
                    <legend className="text-xs uppercase tracking-widest font-bold mb-3">Medio de pago</legend>
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map((m) => (
                        <label
                          key={m.id}
                          className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${
                            payment === m.id ? 'border-brand-ink bg-brand-ink/5' : 'border-brand-ink/15'
                          }`}
                        >
                          <input type="radio" name="payment" value={m.id} checked={payment === m.id} onChange={() => setPayment(m.id)} className="mt-1" />
                          {m.id === 'transferencia' ? <Landmark size={18} className="mt-0.5" /> : <Banknote size={18} className="mt-0.5" />}
                          <span>
                            <span className="block text-sm font-medium">{m.label}</span>
                            <span className="block text-xs text-brand-ink/60">{m.hint}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="rounded-2xl bg-brand-ink/5 p-4 text-sm">
                    <p className="flex items-center gap-2 font-medium mb-1">
                      <Truck size={16} /> Envío
                    </p>
                    <p className="text-brand-ink/70">El envío se acuerda con nuestro equipo, conforme a las políticas de envío de LVSM.</p>
                    {SHIPPING_POLICY_POINTS.length > 0 && (
                      <ul className="list-disc pl-5 mt-2 space-y-1 text-brand-ink/70">
                        {SHIPPING_POLICY_POINTS.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                    <Link to="/envios" onClick={close} className="inline-block mt-2 underline hover:text-brand-accent">
                      Ver política de envíos completa
                    </Link>
                    <label className="flex items-start gap-2 mt-3 cursor-pointer">
                      <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
                      <span>Entiendo que el envío se coordina según las políticas de envío.</span>
                    </label>
                  </div>

                  <fieldset className="space-y-3">
                    <legend className="text-xs uppercase tracking-widest font-bold mb-1">Tus datos</legend>
                    {FIELDS.map((f) => (
                      <div key={f.key}>
                        <label htmlFor={`cart-${f.key}`} className="text-xs text-brand-ink/70 block mb-1">{f.label}</label>
                        <input
                          id={`cart-${f.key}`}
                          type={f.type}
                          inputMode={f.inputMode}
                          autoComplete={f.autoComplete}
                          value={customer[f.key]}
                          onChange={(e) => setCustomer({ ...customer, [f.key]: e.target.value })}
                          className="w-full rounded-full border border-brand-ink/20 bg-white px-5 py-3 text-brand-ink"
                        />
                      </div>
                    ))}
                    <p className="text-xs text-brand-ink/50">Usamos estos datos solo para coordinar tu compra y el envío.</p>
                  </fieldset>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-brand-ink/10">
                {error && <p role="alert" className="text-sm text-brand-accent mb-3">{error}</p>}
                <button onClick={advance} className="w-full bg-brand-ink text-brand-paper py-4 rounded-full text-sm uppercase tracking-widest hover:bg-brand-accent transition-colors">
                  Avanzar y coordinar envío
                </button>
                <p className="text-xs text-brand-ink/50 text-center mt-3">No se cobra nada online: el pago y el envío se acuerdan por WhatsApp.</p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
