'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Plus, Minus, Star, ChevronRight } from 'lucide-react';
import { MenuItem } from '@/lib/types';

interface MenuCardProps {
  item: MenuItem;
  quantity: number;
  onCustomize: () => void;
  onRemoveOne: () => void;
}

export default function MenuCard({ item, quantity, onCustomize, onRemoveOne }: MenuCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="bg-[#1A1A1A] rounded-2xl overflow-hidden border border-white/5 hover:border-[#D4A843]/30 transition-all group"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-transparent to-transparent" />
        {item.popular && (
          <div className="absolute top-3 left-3 bg-[#D4A843] text-black text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <Star size={10} fill="black" />
            Popular
          </div>
        )}
        {item.available === false && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="bg-red-500/90 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}
        <div className="absolute bottom-3 right-3 text-[#D4A843] font-display font-bold text-xl">
          ${item.price.toFixed(2)}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-base leading-snug mb-1">{item.name}</h3>
        <p className="text-white/50 text-xs leading-relaxed line-clamp-2 mb-4">{item.description}</p>

        {/* Controls */}
        {item.available === false ? (
          <div className="w-full text-center bg-white/5 border border-white/10 text-white/30 font-semibold text-sm py-2.5 rounded-xl">
            Sold Out
          </div>
        ) : quantity === 0 ? (
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onCustomize}
            className="flex items-center gap-2 bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold text-sm px-4 py-2.5 rounded-xl transition-colors w-full justify-center"
          >
            <Plus size={15} />
            Add to Order
          </motion.button>
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-[#242424] rounded-xl p-1 flex-1">
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onRemoveOne}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
              >
                <Minus size={14} />
              </motion.button>
              <motion.span
                key={quantity}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                className="font-bold text-base text-[#D4A843] flex-1 text-center"
              >
                {quantity}
              </motion.span>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onCustomize}
                className="w-9 h-9 rounded-lg bg-[#D4A843] hover:bg-[#C8891A] flex items-center justify-center transition-colors"
              >
                <Plus size={14} className="text-black" />
              </motion.button>
            </div>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={onCustomize}
              className="w-9 h-9 rounded-xl border border-white/10 hover:border-[#D4A843]/40 flex items-center justify-center transition-colors"
              title="Customize"
            >
              <ChevronRight size={15} className="text-white/40" />
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
