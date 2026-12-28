'use client';

import { motion } from 'framer-motion';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  cartCount: number;
  onCartOpen: () => void;
  storeName?: string;
}

export default function Navbar({ cartCount, onCartOpen, storeName = 'Outback Smash' }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  // Split nama: kata pertama putih, sisanya emas
  const parts = storeName.split(' ');
  const first = parts[0];
  const rest = parts.slice(1).join(' ');

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-[#0D0D0D]/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2">
          <span className="font-display text-xl font-bold tracking-tight">
              <span className="text-white">{first}</span>
              {rest && <span className="text-[#D4A843]"> {rest}</span>}
            </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#menu" className="hover:text-white transition-colors">Menu</a>
          <a href="#order" className="hover:text-white transition-colors">Order</a>
          <a href="#" className="hover:text-white transition-colors">About</a>
          <a href="#" className="hover:text-white transition-colors">Contact</a>
        </nav>

        {/* Right */}
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={onCartOpen}
            className="relative flex items-center gap-2 bg-[#D4A843] hover:bg-[#C8891A] text-black font-semibold text-sm px-4 py-2 rounded-full transition-colors"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-black text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
              >
                {cartCount}
              </motion.span>
            )}
          </motion.button>
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-[#1A1A1A] border-t border-white/5 px-4 py-4 flex flex-col gap-3 text-sm"
        >
          {['Menu', 'Order', 'About', 'Contact'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-white/70 hover:text-white py-1 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {item}
            </a>
          ))}
        </motion.div>
      )}
    </header>
  );
}