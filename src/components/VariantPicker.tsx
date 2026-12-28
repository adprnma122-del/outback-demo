'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X, Minus } from 'lucide-react';
import { CartItem } from '@/lib/types';

interface VariantPickerProps {
  items: CartItem[];          // semua varian dari item yang sama
  onClose: () => void;
  onRemove: (cartKey: string) => void;
}

export default function VariantPicker({ items, onClose, onRemove }: VariantPickerProps) {
  const isOpen = items.length > 0;
  const itemName = items[0]?.name ?? '';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          {/* Sheet — mobile bottom, desktop centered */}

          {/* MOBILE */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="sm:hidden fixed bottom-0 left-0 right-0 bg-[#1A1A1A] rounded-t-3xl z-50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <PickerContent items={items} itemName={itemName} onClose={onClose} onRemove={onRemove} />
          </motion.div>

          {/* DESKTOP */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="hidden sm:flex fixed inset-0 items-center justify-center z-50 p-6"
            onClick={onClose}
          >
            <div
              className="w-full max-w-sm bg-[#1A1A1A] rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <PickerContent items={items} itemName={itemName} onClose={onClose} onRemove={onRemove} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function PickerContent({
  items, itemName, onClose, onRemove,
}: {
  items: CartItem[];
  itemName: string;
  onClose: () => void;
  onRemove: (cartKey: string) => void;
}) {
  return (
    <div className="p-5">
      {/* Handle */}
      <div className="flex justify-center mb-3 sm:hidden">
        <div className="w-10 h-1 rounded-full bg-white/20" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-display font-bold text-base">Which one to remove?</h3>
        <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 transition-colors">
          <X size={16} />
        </button>
      </div>
      <p className="text-white/40 text-xs mb-4">{itemName} — tap the variant you want to reduce by 1</p>

      {/* Variant list */}
      <div className="space-y-2">
        {items.map((entry) => {
          const label = entry.addOns.length > 0
            ? entry.addOns.map((a) => a.label).join(', ')
            : 'No add-ons';
          const noteLabel = entry.note ? ` · 📝 ${entry.note}` : '';

          return (
            <motion.button
              key={entry.cartKey}
              whileTap={{ scale: 0.98 }}
              onClick={() => onRemove(entry.cartKey)}
              className="w-full flex items-center gap-3 bg-[#242424] hover:bg-[#2E2E2E] border border-white/5 hover:border-[#D4A843]/30 rounded-xl px-4 py-3 transition-all text-left"
            >
              {/* Thumbnail */}
              <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <Image src={entry.image} alt={entry.name} fill className="object-cover" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white/90 truncate">{label}{noteLabel}</p>
                <p className="text-xs text-[#D4A843] mt-0.5">
                  ${entry.unitTotal.toFixed(2)} each · qty {entry.quantity}
                </p>
              </div>

              {/* Minus icon */}
              <div className="w-8 h-8 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
                <Minus size={14} className="text-red-400" />
              </div>
            </motion.button>
          );
        })}
      </div>

      <button
        onClick={onClose}
        className="w-full mt-4 text-white/30 text-sm hover:text-white/50 transition-colors py-2"
      >
        Cancel
      </button>
    </div>
  );
}
