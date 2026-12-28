'use client';

import { motion } from 'framer-motion';
import { Clock, UtensilsCrossed } from 'lucide-react';
import { OrderMode } from '@/lib/types';

interface OrderModeSelectorProps {
  mode: OrderMode;
  tableNumber: string;
  onModeChange: (mode: OrderMode) => void;
  onTableChange: (val: string) => void;
}

export default function OrderModeSelector({
  mode,
  tableNumber,
  onModeChange,
  onTableChange,
}: OrderModeSelectorProps) {
  return (
    <div id="order" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-white/5">
        <p className="text-white/40 text-xs uppercase tracking-widest font-medium mb-3">Order Mode</p>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Pickup */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => onModeChange('pickup')}
            className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border transition-all flex-1 ${
              mode === 'pickup'
                ? 'bg-[#D4A843]/10 border-[#D4A843] text-[#D4A843]'
                : 'border-white/10 text-white/50 hover:border-white/20'
            }`}
          >
            <Clock size={18} />
            <div className="text-left">
              <div className="font-semibold text-sm">Pickup</div>
              <div className={`text-xs ${mode === 'pickup' ? 'text-[#D4A843]/70' : 'text-white/30'}`}>Ready in ~15 mins</div>
            </div>
            {mode === 'pickup' && (
              <motion.div
                layoutId="mode-indicator"
                className="ml-auto w-2 h-2 rounded-full bg-[#D4A843]"
              />
            )}
          </motion.button>

          {/* Dine-In */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => onModeChange('dine-in')}
            className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border transition-all flex-1 ${
              mode === 'dine-in'
                ? 'bg-[#D4A843]/10 border-[#D4A843] text-[#D4A843]'
                : 'border-white/10 text-white/50 hover:border-white/20'
            }`}
          >
            <UtensilsCrossed size={18} />
            <div className="text-left">
              <div className="font-semibold text-sm">Table Dine-In</div>
              <div className={`text-xs ${mode === 'dine-in' ? 'text-[#D4A843]/70' : 'text-white/30'}`}>Order at your table</div>
            </div>
            {mode === 'dine-in' && (
              <motion.div
                layoutId="mode-indicator"
                className="ml-auto w-2 h-2 rounded-full bg-[#D4A843]"
              />
            )}
          </motion.button>

          {/* Table number input (shown when dine-in) */}
          {mode === 'dine-in' && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              className="flex items-center gap-2"
            >
              <input
                type="number"
                min="1"
                max="99"
                placeholder="Table #"
                value={tableNumber}
                onChange={(e) => onTableChange(e.target.value)}
                className="w-28 bg-[#242424] border border-[#D4A843]/30 focus:border-[#D4A843] text-white placeholder-white/30 text-sm font-semibold px-4 py-3.5 rounded-xl outline-none transition-colors text-center"
              />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}