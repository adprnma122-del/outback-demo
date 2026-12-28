'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { XCircle, ArrowLeft } from 'lucide-react';

export default function CancelPage() {
  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 14 }}
          className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-500/15 rounded-full flex items-center justify-center">
            <XCircle size={44} className="text-red-400" />
          </div>
        </motion.div>

        <h1 className="font-display text-2xl font-bold mb-2">Pembayaran Dibatalkan</h1>
        <p className="text-white/40 text-sm mb-8">
          Pesanan Anda belum diproses. Keranjang belanja masih tersimpan —<br />
          Anda bisa kembali dan mencoba lagi kapan saja.
        </p>

        <Link href="/">
          <motion.div whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold px-8 py-4 rounded-xl text-sm transition-colors">
            <ArrowLeft size={16} /> Kembali ke Menu
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
