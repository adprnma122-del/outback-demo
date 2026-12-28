'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Printer, ShieldCheck } from 'lucide-react';

interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  addOns: { id: string; label: string; price: number }[];
  note?: string | null;
}

interface ReceiptData {
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  total: number;
  mode: string;
  tableNumber?: string | null;
  notes?: string | null;
  paymentMethod: string;
  createdAt: string;
  receiptCode: string;
  items: ReceiptItem[];
}

const PAY_LABEL: Record<string, string> = {
  stripe: 'Kartu Kredit/Debit (Stripe)',
  paypal: 'PayPal',
  simulation: 'Simulasi / Cash',
};

export default function ReceiptPage({ params }: { params: { orderNumber: string } }) {
  const [data, setData] = useState<ReceiptData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/by-number/${params.orderNumber}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true));
  }, [params.orderNumber]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-4xl mb-4">🧾</p>
          <p className="text-white/40 mb-4">Struk tidak ditemukan.</p>
          <Link href="/" className="text-[#D4A843] text-sm underline">← Kembali ke Menu</Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const date = new Date(data.createdAt);
  const dateStr = date.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const orderNum = `#OB-${String(data.orderNumber).padStart(4, '0')}`;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; margin: 0; }
          .receipt-card {
            box-shadow: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            margin: 0 !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-[#0D0D0D] py-8 px-4">

        {/* Tombol atas — hilang saat cetak */}
        <div className="no-print max-w-sm mx-auto mb-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5 text-white/40 hover:text-white text-sm transition-colors">
            <ArrowLeft size={14} /> Kembali
          </Link>
          <button onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-[#D4A843] text-black text-xs font-bold px-4 py-2 rounded-xl hover:bg-[#C8891A] transition-colors">
            <Printer size={13} /> Simpan / Cetak
          </button>
        </div>

        {/* Kartu struk */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="receipt-card max-w-sm mx-auto bg-white text-gray-900 rounded-2xl overflow-hidden shadow-2xl">

          {/* Header gelap */}
          <div className="bg-[#0D0D0D] text-white text-center px-6 py-5">
            <p className="text-[#D4A843] text-xs font-bold tracking-widest uppercase mb-1">Struk Digital</p>
            <h1 className="font-bold text-lg">Outback Smash Burgers</h1>
            <p className="text-white/40 text-xs mt-0.5">12 Marine Parade, Bondi Beach NSW 2026</p>
            <p className="text-white/30 text-xs">Open 11am–10pm · ABN 00 000 000 000</p>
          </div>

          <div className="px-5 py-5 space-y-4">

            {/* Nomor & tanggal */}
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider">No. Pesanan</p>
                <p className="font-bold text-xl text-[#D4A843]">{orderNum}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">{dateStr}</p>
                <p className="text-xs text-gray-400">{timeStr}</p>
              </div>
            </div>

            {/* Pemesan & mode */}
            <div className="flex justify-between text-sm">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Pemesan</p>
                <p className="font-semibold">{data.customerName}</p>
                <p className="text-gray-400 text-xs">{data.customerPhone}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Mode</p>
                <p className="font-semibold">
                  {data.mode === 'dine-in' ? `Dine-In` : 'Pickup'}
                </p>
                {data.mode === 'dine-in' && data.tableNumber && (
                  <p className="text-xs text-gray-400">Meja {data.tableNumber}</p>
                )}
              </div>
            </div>

            {/* Pemisah */}
            <div className="border-t-2 border-dashed border-gray-200" />

            {/* Item pesanan */}
            <div className="space-y-3">
              {data.items.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{item.quantity}× {item.name}</span>
                    <span className="font-semibold">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                  </div>
                  {item.addOns?.length > 0 && (
                    <div className="pl-3 mt-0.5 space-y-0.5">
                      {item.addOns.map((ao, j) => (
                        <div key={j} className="flex justify-between text-xs text-gray-400">
                          <span>+ {ao.label}</span>
                          <span>+${(ao.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {item.note && (
                    <p className="text-xs text-gray-400 italic pl-3 mt-0.5">📝 {item.note}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t-2 border-dashed border-gray-200" />

            {/* Total */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Subtotal (incl. 10% GST)</span>
                <span>${data.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>TOTAL</span>
                <span>${data.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Pembayaran</span>
                <span>{PAY_LABEL[data.paymentMethod] ?? data.paymentMethod}</span>
              </div>
            </div>

            {data.notes && (
              <>
                <div className="border-t border-dashed border-gray-200" />
                <p className="text-xs text-gray-400 italic">📝 Catatan: {data.notes}</p>
              </>
            )}

            <div className="border-t-2 border-dashed border-gray-200" />

            {/* Kode verifikasi */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center gap-1.5 mb-2">
                <ShieldCheck size={13} className="text-[#D4A843]" />
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Kode Verifikasi</p>
              </div>
              <p className="font-mono font-bold text-base tracking-widest text-center py-2 text-gray-900 bg-white rounded-lg border border-gray-200">
                {data.receiptCode}
              </p>
              <p className="text-xs text-gray-400 text-center mt-2 leading-relaxed">
                Tunjukkan kode ini kepada staff untuk memverifikasi keaslian pesanan Anda
              </p>
            </div>

            {/* Footer */}
            <p className="text-center text-xs text-gray-300 pt-1">
              Terima kasih telah memesan! 🤙<br />
              <span className="text-gray-200">outback-demo.vercel.app</span>
            </p>
          </div>
        </motion.div>

        {/* Tombol simpan bawah — hilang saat cetak */}
        <div className="no-print max-w-sm mx-auto mt-5 space-y-2">
          <button onClick={() => window.print()}
            className="w-full flex items-center justify-center gap-2 bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold py-4 rounded-xl text-sm transition-colors">
            <Printer size={16} /> Simpan Struk (PDF / Cetak)
          </button>
          <p className="text-center text-white/25 text-xs">
            Di dialog cetak → pilih &quot;Save as PDF&quot; untuk simpan ke perangkat
          </p>
        </div>
      </div>
    </>
  );
}
