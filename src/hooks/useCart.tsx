import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STATIC_PRODUCTS, type Product } from '../data/products';
import { track } from '../lib/analytics';

// Carrito de LVSM. Cada pieza es única (ropa/carteras pre-owned: stock 1), así
// que no hay cantidades: una pieza está en el carrito o no está.
//
// Se guardan solo los IDs (no el producto entero): las imágenes locales
// cambian de URL en cada build, y un producto guardado entero quedaría con
// fotos rotas tras un deploy. Los productos se resuelven contra el catálogo;
// si una pieza ya no existe (se vendió o se sacó), se descarta sola.
interface CartContextValue {
  items: Product[];
  count: number;
  has: (id: string) => boolean;
  add: (product: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'lvsm_cart';

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children, catalog = STATIC_PRODUCTS }: { children: ReactNode; catalog?: Product[] }) {
  const [ids, setIds] = useState<string[]>(readIds);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* storage lleno o bloqueado: el carrito sigue andando en memoria */
    }
  }, [ids]);

  const items = useMemo(
    () => ids.map((id) => catalog.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
    [ids, catalog],
  );

  const add = useCallback((product: Product) => {
    setIds((prev) => (prev.includes(product.id) ? prev : [...prev, product.id]));
    track('add_to_cart', { id: product.id, name: product.name });
  }, []);

  const remove = useCallback((id: string) => {
    setIds((prev) => prev.filter((x) => x !== id));
    track('remove_from_cart', { id });
  }, []);

  const clear = useCallback(() => setIds([]), []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <CartContext.Provider value={{ items, count: items.length, has, add, remove, clear, isOpen, open, close }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
