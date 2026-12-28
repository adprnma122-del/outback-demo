'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { CheckCircle, Clock, ShoppingBag, ArrowLeft, FileText } from 'lucide-react';

interface OrderSummary {
  orderNumber: number;
  customerName: string;
  total: number;
  mode: string;
  tableNumber?: string;
  items: { name: string; quantity: number; unitPrice: number }[];
}

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get('session_id');
  const paypalOrderId = params.get('token');
  const orderNumberDirect = params.get('order');

  const [state, setState] = useState<'loading' | 'done' | 'error'>('loading');
  const [order, setOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    async function resolve() {
      try {
        let orderNumber: number | null = null;

        if (sessionId) {
          const r = await fetch(`/api/payments/stripe/session?session_id=${sessionId}`);
          if (!r.ok) throw new Error();
          const d = await r.json();
          orderNumber = d.orderNumber;
        } else if (paypalOrderId) {
          const r = await fetch('/api/payments/paypal/capture-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: paypalOrderId }),
          });
          if (!r.ok) throw new Error();
          const d = await r.json();
          orderNumber = d.orderNumber;
        } else if (orderNumberDirect) {
          orderNumber = parseInt(orderNumberDirect);
        }

        if (!orderNumber) throw new Error('No order number');

        const r2 = await fetch(`/api/orders/by-number/${orderNumber}`);
        if (r2.ok) setOrder(await r2.json());
        setState('done');
      } catch {
        setState('error');
      }
    }
    resolve();
  }, [sessionId, paypalOrderId, orderNumberDirect]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-10 h-10 border-2 border-[#D4A843] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="font-display text-2xl font-bold mb-2">Gagal memverifikasi pesanan</h1>
          <p className="text-white/40 text-sm mb-6">Jika pembayaran sudah terpotong, pesanan Anda tetap tercatat. Hubungi staff untuk konfirmasi.</p>
          <Link href="/" className="inline-block bg-[#D4A843] text-black font-bold px-6 py-3 rounded-xl text-sm">Kembali ke Menu</Link>
        </div>
      </div>
    );
  }

  const orderNum = order?.orderNumber ? `#OB-${String(order.orderNumber).padStart(4, '0')}` : '—';

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 14, delay: 0.1 }}
          className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
            <CheckCircle size={44} className="text-green-400" />
          </div>
        </motion.div>

        <div className="text-center mb-6">
          <p className="text-white/40 text-sm mb-1">Pembayaran berhasil!</p>
          <h1 className="font-display text-3xl font-bold text-[#D4A843]">{orderNum}</h1>
          {order && <p className="text-white/60 text-sm mt-1">Halo, {order.customerName}!</p>}
        </div>

        <div className="bg-[#1A1A1A] rounded-2xl p-4 mb-4 flex items-center gap-3 border border-[#D4A843]/20">
          <Clock size={20} className="text-[#D4A843] flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold">Estimasi siap: ~15 menit</p>
            <p className="text-white/40 text-xs">
              {order?.mode === 'dine-in'
                ? `Dine-In · Meja ${order.tableNumber}`
                : 'Silakan ambil di counter'}
            </p>
          </div>
        </div>

        {order && (
          <div className="bg-[#1A1A1A] rounded-2xl p-4 mb-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag size={14} className="text-white/40" />
              <p className="text-xs uppercase tracking-widest text-white/40 font-medium">Ringkasan Pesanan</p>
            </div>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-white/70">{item.quantity}× {item.name}</span>
                  <span className="text-white/50">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-base pt-3 mt-2 border-t border-white/10">
              <span>Total</span>
              <span className="text-[#D4A843]">${order.total.toFixed(2)}</span>
            </div>
          </div>
        )}

        <Link href="/">
          <motion.div whileTap={{ scale: 0.97 }}
            className="w-full bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold py-4 rounded-xl text-sm text-center flex items-center justify-center gap-2 transition-colors">
            <ArrowLeft size={16} /> Kembali ke Menu
          </motion.div>
        </Link>
        {order && (
          <Link href={`/receipt/${order.orderNumber}`}>
            <motion.div whileTap={{ scale: 0.97 }}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold py-3.5 rounded-xl text-sm text-center flex items-center justify-center gap-2 transition-colors mt-3">
              <FileText size={15} /> Lihat & Simpan Struk
            </motion.div>
          </Link>
        )}
      </motion.div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SuccessContent />
    </Suspense>
  );
}
