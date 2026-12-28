'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { X, Plus, Minus, Check, Trash2 } from 'lucide-react';
import { MenuItem, AddOn, Category } from '@/lib/types';
import { ADDONS_BY_CATEGORY } from '@/lib/addons-data';

interface CustomizeModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirm: (item: MenuItem, selectedAddOns: AddOn[], note: string, qty: number) => void;
}

interface LineItem {
  id: string;
  qty: number;
  addOns: string[];
  note: string;
}

function makeId() {
  return Math.random().toString(36).slice(2, 8);
}

function newLine(): LineItem {
  return { id: makeId(), qty: 1, addOns: [], note: '' };
}

export default function CustomizeModal({ item, onClose, onConfirm }: CustomizeModalProps) {
  const [lines, setLines] = useState<LineItem[]>([newLine()]);
  const [availableAddOns, setAvailableAddOns] = useState<AddOn[]>([]);
  const [addOnsLoading, setAddOnsLoading] = useState(false);

  // Reset lines setiap modal dibuka
  useEffect(() => {
    if (item) setLines([newLine()]);
  }, [item?.id]);

  // Fetch topping dari DB setiap modal dibuka, filter kategori saja (sold out tetap tampil tapi disabled)
  useEffect(() => {
    if (!item) return;
    setAddOnsLoading(true);
    fetch('/api/addons')
      .then((r) => r.json())
      .then((all: AddOn[]) => {
        const filtered = all.filter((a) => a.category === item.category);
        // Jika DB kosong atau belum di-seed, pakai data statis sebagai fallback
        setAvailableAddOns(
          filtered.length > 0
            ? filtered
            : (ADDONS_BY_CATEGORY[item.category as Category] ?? [])
        );
      })
      .catch(() => {
        // Koneksi gagal — pakai data statis supaya topping tetap tampil
        setAvailableAddOns(ADDONS_BY_CATEGORY[item.category as Category] ?? []);
      })
      .finally(() => setAddOnsLoading(false));
  }, [item?.id, item?.category]);

  if (!item) return null;

  const updateLine = (id: string, patch: Partial<LineItem>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const toggleAddon = (lineId: string, addonId: string) =>
    setLines((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? {
              ...l,
              addOns: l.addOns.includes(addonId)
                ? l.addOns.filter((a) => a !== addonId)
                : [...l.addOns, addonId],
            }
          : l,
      ),
    );

  const addLine = () => setLines((prev) => [...prev, newLine()]);

  const removeLine = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const lineTotal = (line: LineItem) => {
    const addOnsSum = availableAddOns
      .filter((a) => line.addOns.includes(a.id) && a.available !== false)
      .reduce((s, a) => s + a.price, 0);
    return (item.price + addOnsSum) * line.qty;
  };

  const grandTotal = lines.reduce((s, l) => s + lineTotal(l), 0);

  const handleConfirm = () => {
    lines.forEach((line) => {
      const selectedAddOns = availableAddOns.filter((a) => line.addOns.includes(a.id));
      onConfirm(item, selectedAddOns, line.note, line.qty);
    });
    onClose();
  };

  const inner = (
    <>
      {/* Drag handle mobile */}
      <div className="flex justify-center pt-3 pb-1 sm:hidden">
        <div className="w-10 h-1 rounded-full bg-white/20" />
      </div>

      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-3 pb-4 border-b border-white/5 flex-shrink-0">
        <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
          <Image src={item.image} alt={item.name} fill className="object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-display text-base font-bold leading-tight">{item.name}</h2>
          <p className="text-white/50 text-xs mt-0.5 line-clamp-1">{item.description}</p>
          <p className="text-[#D4A843] font-semibold text-sm mt-1">from ${item.price.toFixed(2)}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable lines */}
      <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
        <AnimatePresence initial={false}>
          {lines.map((line, idx) => {
            const lineSubs = availableAddOns.filter((a) => line.addOns.includes(a.id));
            const linePrice = lineTotal(line);

            return (
              <motion.div
                key={line.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-[#242424] rounded-2xl overflow-hidden border border-white/5"
              >
                {/* Line header */}
                <div className="flex items-center justify-between px-4 pt-3 pb-2">
                  <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                    Order {idx + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#D4A843] font-bold text-sm">${linePrice.toFixed(2)}</span>
                    {lines.length > 1 && (
                      <button
                        onClick={() => removeLine(line.id)}
                        className="p-1 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Qty */}
                <div className="flex items-center gap-3 px-4 pb-3">
                  <span className="text-xs text-white/40 w-12">Qty</span>
                  <div className="flex items-center gap-2 bg-[#1A1A1A] rounded-xl px-2 py-1.5">
                    <button
                      onClick={() => updateLine(line.id, { qty: Math.max(1, line.qty - 1) })}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <motion.span
                      key={line.qty}
                      initial={{ scale: 1.3 }}
                      animate={{ scale: 1 }}
                      className="font-bold w-5 text-center text-[#D4A843] text-sm"
                    >
                      {line.qty}
                    </motion.span>
                    <button
                      onClick={() => updateLine(line.id, { qty: line.qty + 1 })}
                      className="w-7 h-7 rounded-lg bg-[#D4A843] hover:bg-[#C8891A] flex items-center justify-center transition-colors"
                    >
                      <Plus size={12} className="text-black" />
                    </button>
                  </div>
                  <span className="text-xs text-white/25">
                    × ${(item.price + lineSubs.reduce((s, a) => s + a.price, 0)).toFixed(2)}
                  </span>
                </div>

                {/* Add-ons */}
                <div className="px-4 pb-3">
                  <p className="text-xs text-white/30 mb-2 uppercase tracking-wider">
                    Add-ons
                  </p>
                  {addOnsLoading ? (
                    <p className="text-xs text-white/20 italic">Loading toppings…</p>
                  ) : availableAddOns.length === 0 ? (
                    <p className="text-xs text-white/20 italic">Tidak ada topping tersedia</p>
                  ) : (
                  <div className="flex flex-wrap gap-2">
                    {availableAddOns.map((addon) => {
                      const active = line.addOns.includes(addon.id);
                      const soldOut = addon.available === false;
                      return (
                        <motion.button
                          key={addon.id}
                          whileTap={soldOut ? {} : { scale: 0.95 }}
                          onClick={() => !soldOut && toggleAddon(line.id, addon.id)}
                          disabled={soldOut}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                            soldOut
                              ? 'bg-transparent border-white/5 text-white/25 cursor-not-allowed'
                              : active
                              ? 'bg-[#D4A843]/15 border-[#D4A843] text-[#D4A843]'
                              : 'bg-[#1A1A1A] border-white/10 text-white/50 hover:border-white/25'
                          }`}
                        >
                          {!soldOut && (
                            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all ${
                              active ? 'bg-[#D4A843] border-[#D4A843]' : 'border-white/30'
                            }`}>
                              {active && <Check size={8} className="text-black" strokeWidth={3} />}
                            </div>
                          )}
                          <span className={soldOut ? 'line-through' : ''}>{addon.label}</span>
                          {soldOut ? (
                            <span className="text-white/20 no-underline">Habis</span>
                          ) : (
                            <span className={active ? 'text-[#D4A843]/70' : 'text-white/30'}>
                              +${addon.price.toFixed(2)}
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                  )}
                </div>

                {/* Note */}
                <div className="px-4 pb-4">
                  <input
                    type="text"
                    value={line.note}
                    onChange={(e) => updateLine(line.id, { note: e.target.value })}
                    placeholder="Special instructions… (optional)"
                    maxLength={80}
                    className="w-full bg-[#1A1A1A] border border-white/8 focus:border-[#D4A843]/40 text-white placeholder-white/20 text-xs px-3 py-2.5 rounded-xl outline-none transition-colors"
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Add another order line */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={addLine}
          className="w-full border border-dashed border-white/15 hover:border-[#D4A843]/40 text-white/35 hover:text-[#D4A843] text-sm font-medium py-3 rounded-2xl transition-all flex items-center justify-center gap-2"
        >
          <Plus size={14} />
          Add same item with different extras
        </motion.button>
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 pt-3 border-t border-white/5 bg-[#1A1A1A] flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/40 text-sm">
            {lines.reduce((s, l) => s + l.qty, 0)} item{lines.reduce((s, l) => s + l.qty, 0) !== 1 ? 's' : ''}
          </span>
          <span className="text-[#D4A843] font-bold text-xl">${grandTotal.toFixed(2)}</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleConfirm}
          className="w-full bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold py-4 rounded-xl text-sm transition-colors flex items-center justify-between px-5"
        >
          <span>Add to Order</span>
          <span>${grandTotal.toFixed(2)}</span>
        </motion.button>
      </div>
    </>
  );

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50"
          />
          {/* MOBILE */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="sm:hidden fixed bottom-0 left-0 right-0 bg-[#1A1A1A] rounded-t-3xl z-50 shadow-2xl flex flex-col"
            style={{ maxHeight: '92dvh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {inner}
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
              className="w-full max-w-md bg-[#1A1A1A] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              style={{ maxHeight: 'min(680px, 90vh)' }}
              onClick={(e) => e.stopPropagation()}
            >
              {inner}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
