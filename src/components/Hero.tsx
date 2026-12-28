'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { ChevronDown, Flame } from 'lucide-react';
import { StoreSettings } from '@/lib/types';

interface HeroProps {
  onOrderNow: () => void;
  settings: StoreSettings;
}

export default function Hero({ onOrderNow, settings }: HeroProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=1600&q=90"
          alt="Smash burger hero"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D] via-[#0D0D0D]/80 to-[#0D0D0D]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 w-full">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-2 text-[#D4A843] text-sm font-medium mb-4"
          >
            <Flame size={16} fill="#D4A843" />
            <span>Freshly Smashed Daily — {settings.heroSubtitle}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6"
          >
            Where Taste Meets{' '}
            <span className="text-[#D4A843]">Outback</span>{' '}
            Elegance
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-white/60 text-base sm:text-lg leading-relaxed mb-8 max-w-lg"
          >
            Hand-smashed Aussie beef burgers, loaded fries and thick shakes —
            crafted fresh to order and ready in 15 minutes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <motion.button
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.02 }}
              onClick={onOrderNow}
              className="bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold px-8 py-4 rounded-xl text-sm transition-colors"
            >
              Order Pickup / Dine-In →
            </motion.button>
            <motion.a
              whileTap={{ scale: 0.96 }}
              href="#menu"
              className="border border-white/20 hover:border-white/40 text-white font-medium px-8 py-4 rounded-xl text-sm transition-colors text-center"
            >
              Browse Menu
            </motion.a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex gap-8 mt-14"
          >
            {[
              { value: '4.9★', label: 'Google Rating' },
              { value: '15 min', label: 'Avg. Pickup' },
              { value: '100%', label: 'Aussie Beef' },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-[#D4A843] font-display font-bold text-xl">{value}</div>
                <div className="text-white/40 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30"
      >
        <ChevronDown size={24} />
      </motion.div>
    </section>
  );
}