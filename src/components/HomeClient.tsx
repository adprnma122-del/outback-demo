'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import OrderModeSelector from '@/components/OrderModeSelector';
import MenuCard from '@/components/MenuCard';
import CartDrawer from '@/components/CartDrawer';
import CustomizeModal from '@/components/CustomizeModal';
import ReviewsSection from '@/components/ReviewsSection';
import KeepAlive from '@/components/KeepAlive';
import { CartItem, Category, MenuItem, OrderMode, AddOn, StoreSettings } from '@/lib/types';

const CATEGORIES: Category[] = ['Smash Burgers', 'Loaded Fries', 'Cold Drinks', 'Shakes'];

/** ID stabil per entri cart — tidak berubah walau add-on diubah. */
const makeUid = () => Math.random().toString(36).slice(2, 9);

type DbAddOn = AddOn & { available: boolean; category: string };

interface HomeClientProps {
  menuItems: MenuItem[];
  settings: StoreSettings;
}

export default function HomeClient({ menuItems, settings }: HomeClientProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>('Smash Burgers');
  const [orderMode, setOrderMode] = useState<OrderMode>('pickup');
  const [tableNumber, setTableNumber] = useState('');
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);
  const [allAddOns, setAllAddOns] = useState<DbAddOn[]>([]);
  const [liveMenu, setLiveMenu] = useState<MenuItem[]>(menuItems);
  const [soldOutWarning, setSoldOutWarning] = useState<string[]>([]);
  const menuRef = useRef<HTMLElement>(null);

  // Refresh menu dari DB — sinkronkan status sold out
  const refreshMenu = useCallback(() => {
    fetch('/api/menu')
      .then((r) => r.json())
      .then((fresh: MenuItem[]) => {
        setLiveMenu(fresh);

        // Cek apakah ada item di keranjang yang baru saja jadi sold out
        setCart((prev) => {
          const soldOutIds = new Set(
            fresh.filter((m) => m.available === false).map((m) => m.id)
          );
          if (soldOutIds.size === 0) return prev;

          const affected = prev.filter((i) => soldOutIds.has(i.id));
          if (affected.length === 0) return prev;

          // Tampilkan peringatan lalu hapus dari keranjang
          setSoldOutWarning(affected.map((i) => i.name));
          return prev.filter((i) => !soldOutIds.has(i.id));
        });
      })
      .catch(() => {});
  }, []);

  // Auto-refresh setiap 30 detik + saat tab/window aktif kembali
  useEffect(() => {
    const interval = setInterval(refreshMenu, 30_000);
    window.addEventListener('focus', refreshMenu);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refreshMenu);
    };
  }, [refreshMenu]);

  // Auto-hapus peringatan sold out setelah 6 detik
  useEffect(() => {
    if (soldOutWarning.length === 0) return;
    const t = setTimeout(() => setSoldOutWarning([]), 6000);
    return () => clearTimeout(t);
  }, [soldOutWarning]);

  // Fetch semua topping dari DB — saat load dan setiap kali cart dibuka
  const fetchAddOns = () => {
    fetch('/api/addons')
      .then((r) => r.json())
      .then((data: DbAddOn[]) => setAllAddOns(data))
      .catch(() => {});
  };

  useEffect(() => { fetchAddOns(); }, []);

  // Refresh topping tiap kali cart dibuka supaya status sold-out selalu terkini
  useEffect(() => { if (cartOpen) fetchAddOns(); }, [cartOpen]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const getItemQuantity = (id: string) =>
    cart.filter((i) => i.id === id).reduce((s, i) => s + i.quantity, 0);

  const handleAddToCart = (item: MenuItem, addOns: AddOn[], note: string, qty: number) => {
    const addOnKey = addOns.map((a) => a.id).sort().join('+');
    const noteKey = note.trim().toLowerCase();
    const cartKey = `${item.id}__${addOnKey}__${noteKey}`;
    const unitTotal = item.price + addOns.reduce((s, a) => s + a.price, 0);

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) => i.cartKey === cartKey ? { ...i, quantity: i.quantity + qty } : i);
      }
      return [...prev, { ...item, cartKey, uid: makeUid(), quantity: qty, addOns, note: note.trim(), unitTotal }];
    });
  };

  const handleRemoveOne = (id: string) => {
    setCart((prev) => {
      const entries = prev.filter((i) => i.id === id);
      if (!entries.length) return prev;
      const first = entries[0];
      return first.quantity === 1
        ? prev.filter((i) => i.cartKey !== first.cartKey)
        : prev.map((i) => i.cartKey === first.cartKey ? { ...i, quantity: i.quantity - 1 } : i);
    });
  };

  const handleUpdateQuantity = (cartKey: string, delta: number) => {
    setCart((prev) => {
      const item = prev.find((i) => i.cartKey === cartKey);
      if (!item) return prev;
      if (delta < 0 && item.quantity === 1) return prev.filter((i) => i.cartKey !== cartKey);
      return prev.map((i) => i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i);
    });
  };

  const handleDeleteItem = (cartKey: string) =>
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));

  const handleUpdateAddOns = (cartKey: string, addOns: AddOn[]) => {
    setCart((prev) => {
      const target = prev.find((i) => i.cartKey === cartKey);
      if (!target) return prev;
      const addOnKey = addOns.map((a) => a.id).sort().join('+');
      const noteKey = target.note.trim().toLowerCase();
      const newCartKey = `${target.id}__${addOnKey}__${noteKey}`;
      const unitTotal = target.price + addOns.reduce((s, a) => s + a.price, 0);
      const duplicate = prev.find((i) => i.cartKey === newCartKey && i.cartKey !== cartKey);
      if (duplicate) {
        return prev
          .filter((i) => i.cartKey !== cartKey)
          .map((i) => i.cartKey === newCartKey ? { ...i, quantity: i.quantity + target.quantity } : i);
      }
      return prev.map((i) =>
        i.cartKey === cartKey ? { ...i, cartKey: newCartKey, addOns, unitTotal } : i,
      );
    });
  };

  const filtered = liveMenu.filter((m) => m.category === activeCategory);
  const c = settings.primaryColor;

  return (
    <>
      <KeepAlive />
      {/* Dynamic theme colour */}
      <style>{`:root { --brand: ${c}; } .text-brand { color: ${c}; } .bg-brand { background-color: ${c}; } .border-brand { border-color: ${c}; }`}</style>

      {/* Banner peringatan sold out — muncul otomatis saat item di keranjang jadi sold out */}
      <AnimatePresence>
        {soldOutWarning.length > 0 && (
          <motion.div
            initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-[60] bg-red-500 text-white text-sm font-semibold px-4 py-3 text-center shadow-lg">
            ⚠️ {soldOutWarning.join(', ')} sudah <strong>Sold Out</strong> dan dihapus dari keranjang Anda.
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar cartCount={cartCount} onCartOpen={() => setCartOpen(true)} storeName={settings.name} />

      <main>
        <Hero onOrderNow={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} settings={settings} />

        {/* Feature strip */}
        <div className="bg-[#D4A843] text-black py-3 overflow-hidden" style={{ backgroundColor: c }}>
          <div className="flex gap-8 animate-marquee whitespace-nowrap text-sm font-semibold">
            {Array.from({ length: 4 }).flatMap(() => [
              '🥩 100% Aussie Beef',
              '🔥 Smashed Fresh to Order',
              '🍟 Hand-Cut Fries Daily',
              '🥤 Thick Shakes Made in-house',
              '⚡ 15-Min Pickup Guarantee',
            ]).map((text, i) => <span key={i} className="mx-6">{text}</span>)}
          </div>
        </div>

        <OrderModeSelector
          mode={orderMode}
          tableNumber={tableNumber}
          onModeChange={setOrderMode}
          onTableChange={setTableNumber}
        />

        <section id="menu" ref={menuRef} className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
          <div className="text-center mb-8">
            <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              className="text-xs uppercase tracking-widest font-medium mb-2" style={{ color: c }}>
              Fresh Every Day
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="font-display text-3xl sm:text-4xl font-bold">
              Our Menu
            </motion.h2>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <motion.button key={cat} whileTap={{ scale: 0.96 }} onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all border ${
                  activeCategory === cat
                    ? 'text-black border-transparent'
                    : 'bg-transparent text-white/60 border-white/10 hover:border-white/30 hover:text-white'
                }`}
                style={activeCategory === cat ? { backgroundColor: c, borderColor: c } : {}}>
                {cat}
              </motion.button>
            ))}
          </div>

          <motion.div key={activeCategory} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                quantity={getItemQuantity(item.id)}
                onCustomize={() => item.available !== false && setModalItem(item)}
                onRemoveOne={() => handleRemoveOne(item.id)}
              />
            ))}
          </motion.div>
        </section>

        <ReviewsSection />

        <footer className="border-t border-white/5 bg-[#0D0D0D] py-10 text-center text-white/30 text-sm">
          <div className="max-w-7xl mx-auto px-6">
            <p className="font-display text-white/60 font-semibold text-base mb-1">
              {settings.name}
            </p>
            <p className="text-xs text-white/20 mb-4">{settings.address} · {settings.hours}</p>
            <p className="text-xs">© 2026 {settings.name}. All prices in AUD and include 10% GST.</p>
          </div>
        </footer>
      </main>

      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }} transition={{ type: 'spring', damping: 24, stiffness: 280 }}
            className="fixed bottom-0 left-0 right-0 z-20 md:hidden px-4 pb-5 pt-2"
            style={{ background: 'linear-gradient(to top, #0D0D0D 60%, transparent)' }}>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setCartOpen(true)}
              className="w-full text-black font-bold py-4 px-5 rounded-2xl shadow-2xl flex items-center justify-between"
              style={{ backgroundColor: c }}>
              <span className="bg-black/20 text-black font-bold text-sm w-8 h-8 rounded-xl flex items-center justify-center">
                {cartCount}
              </span>
              <span className="text-base">View Order</span>
              <span className="text-base font-bold">
                ${cart.reduce((s, i) => s + i.unitTotal * i.quantity, 0).toFixed(2)}
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        allAddOns={allAddOns}
        orderMode={orderMode}
        tableNumber={tableNumber}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleDeleteItem}
        onUpdateAddOns={handleUpdateAddOns}
        onOrderPlaced={() => setCart([])}
      />

      <CustomizeModal
        item={modalItem}
        onClose={() => setModalItem(null)}
        onConfirm={handleAddToCart}
      />
    </>
  );
}
