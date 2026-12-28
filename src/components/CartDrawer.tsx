'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Trash2, ChevronDown, User, Phone, ArrowLeft, Check, FileText } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { CartItem, AddOn } from '@/lib/types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  allAddOns: (AddOn & { available: boolean; category: string })[];
  orderMode: 'pickup' | 'dine-in';
  tableNumber?: string | null;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onUpdateAddOns: (cartKey: string, addOns: AddOn[]) => void;
  onOrderPlaced?: () => void;
}

function CartLineItem({
  item, allAddOns, onUpdateQuantity, onRemove, onUpdateAddOns,
}: {
  item: CartItem;
  allAddOns: (AddOn & { available: boolean; category: string })[];
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onUpdateAddOns: (cartKey: string, addOns: AddOn[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const categoryAddOns = allAddOns.filter((a) => a.category === item.category);

  const toggleAddon = (addon: AddOn) => {
    const already = item.addOns.some((a) => a.id === addon.id);
    const next = already ? item.addOns.filter((a) => a.id !== addon.id) : [...item.addOns, addon];
    onUpdateAddOns(item.cartKey, next);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }}
      className="bg-[#242424] rounded-xl p-3">
      <div className="flex gap-3">
        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
          <Image src={item.image} alt={item.name} fill className="object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm leading-tight truncate">{item.name}</p>
          <p className="text-[#D4A843] font-semibold text-sm mt-0.5">${(item.unitTotal * item.quantity).toFixed(2)}</p>
          {item.unitTotal !== item.price && <p className="text-white/30 text-xs">${item.unitTotal.toFixed(2)} each</p>}
          <div className="flex items-center gap-2 mt-2">
            <button onClick={() => onUpdateQuantity(item.cartKey, -1)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#D4A843]/20 flex items-center justify-center transition-colors">
              <Minus size={13} />
            </button>
            <span className="text-sm font-semibold w-5 text-center">{item.quantity}</span>
            <button onClick={() => onUpdateQuantity(item.cartKey, 1)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#D4A843]/20 flex items-center justify-center transition-colors">
              <Plus size={13} />
            </button>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <button onClick={() => onRemove(item.cartKey)} className="p-1.5 hover:text-red-400 transition-colors">
            <Trash2 size={14} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1.5 text-white/30 hover:text-white/60 transition-colors">
            <motion.div animate={{ rotate: expanded ? 180 : 0 }}><ChevronDown size={14} /></motion.div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-3 pt-3 border-t border-white/5">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-2">Add-ons</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {categoryAddOns.map((addon) => {
                  const active = item.addOns.some((a) => a.id === addon.id);
                  const soldOut = addon.available === false;
                  return (
                    <motion.button key={addon.id} whileTap={soldOut ? {} : { scale: 0.95 }}
                      onClick={() => !soldOut && toggleAddon(addon)} disabled={soldOut}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${soldOut ? 'bg-transparent border-white/5 text-white/20 cursor-not-allowed line-through' : active ? 'bg-[#D4A843]/15 border-[#D4A843] text-[#D4A843]' : 'bg-[#1A1A1A] border-white/10 text-white/50 hover:border-white/25'}`}>
                      {!soldOut && (
                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all ${active ? 'bg-[#D4A843] border-[#D4A843]' : 'border-white/30'}`}>
                          {active && <Check size={8} className="text-black" strokeWidth={3} />}
                        </div>
                      )}
                      {addon.label}
                      {soldOut ? <span className="text-white/20">Habis</span> : <span className={active ? 'text-[#D4A843]/70' : 'text-white/30'}>+${addon.price.toFixed(2)}</span>}
                    </motion.button>
                  );
                })}
              </div>
              {item.note && <div className="text-xs text-white/35 italic">📝 {item.note}</div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function CartDrawer({
  isOpen, onClose, items, allAddOns, orderMode, tableNumber,
  onUpdateQuantity, onRemove, onUpdateAddOns, onOrderPlaced,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [orderNotes, setOrderNotes] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [paying, setPaying] = useState<'stripe' | 'paypal' | 'sim' | null>(null);
  const [error, setError] = useState('');
  const [orderNum, setOrderNum] = useState<number | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitTotal * item.quantity, 0);
  const gst = subtotal * 0.1;
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);

  const handleClose = () => {
    if (paying) return;
    setStep('cart');
    setName(''); setPhone(''); setOrderNotes(''); setError('');
    onClose();
  };

  const cartPayload = () => ({
    customerName: name.trim(),
    customerPhone: phone.trim(),
    mode: orderMode,
    tableNumber: tableNumber ?? null,
    notes: orderNotes || null,
    items: items.map((i) => ({
      menuItemId: i.id,
      quantity: i.quantity,
      addOnIds: i.addOns.map((a) => a.id),
      note: i.note ?? null,
    })),
  });

  const canPay = name.trim().length > 0 && phone.trim().length > 0;

  const handleStripe = async () => {
    if (!canPay) return;
    setError(''); setPaying('stripe');
    try {
      const r = await fetch('/api/payments/stripe/create-session', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cartPayload()),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? 'Gagal membuat sesi Stripe.'); return; }
      window.location.href = d.url;
    } catch { setError('Koneksi gagal. Coba lagi.'); }
    finally { setPaying(null); }
  };

  const handlePayPal = async () => {
    if (!canPay) return;
    setError(''); setPaying('paypal');
    try {
      const r = await fetch('/api/payments/paypal/create-order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cartPayload()),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? 'Gagal membuat order PayPal.'); return; }
      window.location.href = d.url;
    } catch { setError('Koneksi gagal. Coba lagi.'); }
    finally { setPaying(null); }
  };

  const handleSimulate = async () => {
    if (!canPay) return;
    setError(''); setPaying('sim');
    try {
      const r = await fetch('/api/payments/simulate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cartPayload()),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? 'Gagal simulasi.'); return; }
      setOrderNum(d.orderNumber);
      setStep('done');
      onOrderPlaced?.();
    } catch { setError('Koneksi gagal. Coba lagi.'); }
    finally { setPaying(null); }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40" />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#1A1A1A] z-50 flex flex-col shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                {step === 'checkout' && (
                  <button onClick={() => setStep('cart')} className="p-1 hover:text-[#D4A843] transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                )}
                <ShoppingBag className="text-[#D4A843]" size={22} />
                <h2 className="font-display text-xl font-semibold">
                  {step === 'cart' ? 'Your Order' : step === 'checkout' ? 'Checkout' : 'Order Placed!'}
                </h2>
                {step === 'cart' && totalItems > 0 && (
                  <span className="bg-[#D4A843] text-black text-xs font-bold px-2 py-0.5 rounded-full">{totalItems}</span>
                )}
              </div>
              <button onClick={handleClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* STEP: CART */}
            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                      <ShoppingBag size={48} className="text-white/20" />
                      <p className="text-white/40 text-sm">Your cart is empty.<br />Add something delicious!</p>
                    </div>
                  ) : (
                    <>
                      <AnimatePresence initial={false}>
                        {items.map((item) => (
                          <CartLineItem key={item.uid} item={item} allAddOns={allAddOns}
                            onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} onUpdateAddOns={onUpdateAddOns} />
                        ))}
                      </AnimatePresence>
                      <div className="mt-2">
                        <p className="text-xs uppercase tracking-widest text-white/40 font-medium mb-2">Order Notes / Allergies</p>
                        <textarea value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="e.g. No onions, extra sauce, nut allergy…" rows={2} maxLength={200}
                          className="w-full bg-[#242424] border border-white/10 focus:border-[#D4A843]/50 text-white placeholder-white/25 text-sm px-4 py-3 rounded-xl outline-none resize-none transition-colors" />
                      </div>
                    </>
                  )}
                </div>
                {items.length > 0 && (
                  <div className="px-6 py-5 border-t border-white/10 space-y-3">
                    <div className="flex justify-between text-sm text-white/60"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between text-xs text-white/40"><span>Includes 10% GST</span><span>${gst.toFixed(2)}</span></div>
                    <div className="flex justify-between font-semibold text-base pt-1 border-t border-white/10">
                      <span>Total</span><span className="text-[#D4A843]">${subtotal.toFixed(2)}</span>
                    </div>
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => setStep('checkout')}
                      className="w-full bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold py-4 rounded-xl text-sm transition-colors mt-2">
                      Checkout Now →
                    </motion.button>
                  </div>
                )}
              </>
            )}

            {/* STEP: CHECKOUT */}
            {step === 'checkout' && (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  <p className="text-white/40 text-sm">Enter your details to place the order.</p>

                  <div>
                    <label className="text-xs uppercase tracking-widest text-white/40 font-medium block mb-2">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Liam Thompson"
                        className="w-full bg-[#242424] border border-white/10 focus:border-[#D4A843]/50 text-white placeholder-white/25 text-sm pl-10 pr-4 py-3.5 rounded-xl outline-none transition-colors" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs uppercase tracking-widest text-white/40 font-medium block mb-2">Mobile Number (AU)</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 0412 345 678"
                        className="w-full bg-[#242424] border border-white/10 focus:border-[#D4A843]/50 text-white placeholder-white/25 text-sm pl-10 pr-4 py-3.5 rounded-xl outline-none transition-colors" />
                    </div>
                  </div>

                  <div className="bg-[#242424] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs uppercase tracking-widest text-white/40 font-medium">Order Summary</p>
                      <span className="text-xs text-white/30">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.cartKey} className="text-sm">
                          <div className="flex justify-between gap-3">
                            <span className="text-white/80 font-medium">{item.quantity}× {item.name}</span>
                            <span className="text-white/60">${(item.unitTotal * item.quantity).toFixed(2)}</span>
                          </div>
                          {item.addOns.length > 0 && (
                            <div className="mt-1 pl-3 border-l border-[#D4A843]/30 space-y-0.5">
                              {item.addOns.map((ao) => (
                                <div key={ao.id} className="flex justify-between text-xs">
                                  <span className="text-white/45">+ {ao.label}</span>
                                  <span className="text-white/30">+${(ao.price * item.quantity).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {item.note && <p className="text-xs text-white/35 italic mt-1 pl-3">📝 {item.note}</p>}
                          {item.unitTotal !== item.price && (
                            <p className="text-[11px] text-white/25 mt-1">${item.price.toFixed(2)} base · ${item.unitTotal.toFixed(2)} each</p>
                          )}
                        </div>
                      ))}
                    </div>
                    {orderNotes && (
                      <div className="mt-3 pt-3 border-t border-white/5">
                        <p className="text-xs text-white/35 italic">📝 {orderNotes}</p>
                      </div>
                    )}
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
                      <div className="flex justify-between text-xs text-white/40">
                        <span>Subtotal (incl. 10% GST)</span><span>${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-base">
                        <span>Total</span><span className="text-[#D4A843]">${subtotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-4 py-3 rounded-xl">{error}</div>
                  )}
                </div>

                <div className="px-6 py-5 border-t border-white/10 space-y-3">
                  {!canPay && <p className="text-xs text-center text-white/30">Isi nama dan nomor HP untuk melanjutkan</p>}
                  <motion.button whileTap={{ scale: 0.97 }} onClick={handleStripe} disabled={!canPay || paying !== null}
                    className="w-full flex items-center justify-center gap-2 bg-[#635BFF] hover:bg-[#4f46e5] disabled:bg-white/10 disabled:text-white/30 text-white font-bold py-3.5 rounded-xl text-sm transition-colors">
                    {paying === 'stripe' ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <span className="font-black tracking-tight text-base">S</span>
                    )}
                    Pay with Stripe · ${subtotal.toFixed(2)}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={handlePayPal} disabled={!canPay || paying !== null}
                    className="w-full flex items-center justify-center gap-2 bg-[#FFC439] hover:bg-[#f0b429] disabled:bg-white/10 disabled:text-white/30 text-[#003087] font-bold py-3.5 rounded-xl text-sm transition-colors">
                    {paying === 'paypal' ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-[#003087] border-t-transparent rounded-full" />
                    ) : (
                      <span className="font-black italic text-base text-[#003087]">P</span>
                    )}
                    Pay with PayPal · ${subtotal.toFixed(2)}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={handleSimulate} disabled={!canPay || paying !== null}
                    className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white/60 font-medium py-3 rounded-xl text-xs transition-colors border border-white/10">
                    {paying === 'sim' ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="w-3 h-3 border-2 border-white/40 border-t-transparent rounded-full" />
                    ) : '🧪'}
                    Simulasi (Test tanpa bayar)
                  </motion.button>
                </div>
              </>
            )}

            {/* STEP: DONE */}
            {step === 'done' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 14 }}
                  className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center text-4xl">✅</motion.div>
                <div>
                  {orderNum && <p className="text-[#D4A843] font-bold text-lg mb-1">#OB-{String(orderNum).padStart(4, '0')}</p>}
                  <h3 className="font-display text-2xl font-bold mb-2">Order Placed!</h3>
                  <p className="text-white/50 text-sm">Thanks {name}! Estimasi siap ~15 menit.</p>
                </div>
                <motion.button whileTap={{ scale: 0.97 }} onClick={handleClose}
                  className="bg-[#D4A843] text-black font-bold px-8 py-3 rounded-xl text-sm">Back to Menu</motion.button>
                {orderNum && (
                  <Link href={`/receipt/${orderNum}`} onClick={handleClose}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors">
                    <FileText size={15} /> Lihat Struk
                  </Link>
                )}
              </div>
            )}

          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

