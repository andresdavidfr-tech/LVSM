import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WishlistModal } from '../WishlistModal';
import { CartDrawer } from '../CartDrawer';
import { FlorChat } from '../chat/FlorChat';
import { useScrollToHash } from '../../hooks/useScrollToHash';

export function Layout() {
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  useScrollToHash();

  return (
    <div className="selection:bg-brand-accent selection:text-white">
      <Navbar onOpenWishlist={() => setIsWishlistOpen(true)} />
      <main>
        <Outlet />
      </main>
      <Footer />

      <WishlistModal isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />

      {/* Chat con Flor (la asistente del WhatsApp) — adentro tiene el link a WhatsApp */}
      <CartDrawer />

      <FlorChat />
    </div>
  );
}
