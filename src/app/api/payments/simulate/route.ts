import { NextResponse } from 'next/server';
import { validateAndPrice, persistOrder } from '@/lib/checkout';

export const dynamic = 'force-dynamic';

/**
 * MODE SIMULASI — untuk menguji alur tanpa Stripe/PayPal.
 * Validasi lebih longgar: nomor HP bebas format, add-on tidak wajib ada di DB.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, mode, tableNumber, notes, items } = body;

    // Validasi dasar — lebih longgar dari Stripe/PayPal (hanya wajib tidak kosong)
    if (!customerName?.trim())
      return NextResponse.json({ error: 'Nama pemesan wajib diisi.' }, { status: 400 });
    if (!customerPhone?.trim())
      return NextResponse.json({ error: 'Nomor HP wajib diisi.' }, { status: 400 });
    if (!Array.isArray(items) || items.length === 0)
      return NextResponse.json({ error: 'Keranjang kosong.' }, { status: 400 });

    // Coba validasi penuh (menu + add-ons dari DB)
    let result = await validateAndPrice(items);

    // Jika gagal (kemungkinan add-on belum di-seed), coba lagi tanpa add-ons
    if (!result) {
      const itemsNoAddons = items.map((i: { menuItemId: string; quantity: number; note?: string }) => ({
        ...i,
        addOnIds: [],
      }));
      result = await validateAndPrice(itemsNoAddons);
    }

    if (!result)
      return NextResponse.json(
        { error: 'Item menu tidak ditemukan di database. Pastikan sudah jalankan: npm run db:seed' },
        { status: 422 },
      );

    const order = await persistOrder({
      validated: result.validated,
      subtotal: result.subtotal,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      mode,
      tableNumber: tableNumber ?? null,
      notes: notes ?? null,
      paymentMethod: 'simulation',
      paymentRef: `sim_${Date.now()}`,
    });

    return NextResponse.json({ orderNumber: order.orderNumber });
  } catch (err) {
    console.error('[payments/simulate]', err);
    return NextResponse.json({ error: 'Gagal menyimpan pesanan simulasi.' }, { status: 500 });
  }
}
