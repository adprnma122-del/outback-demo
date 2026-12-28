import { NextResponse } from 'next/server';
import { persistOrder, ValidatedItem } from '@/lib/checkout';

export const dynamic = 'force-dynamic';

async function getPayPalToken(): Promise<string> {
  const res = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  return data.access_token;
}

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();
    if (!orderId) return NextResponse.json({ error: 'orderId wajib.' }, { status: 400 });

    const token = await getPayPalToken();

    // Capture order
    const captureRes = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    const capture = await captureRes.json();

    if (capture.status !== 'COMPLETED') {
      return NextResponse.json({ error: 'Pembayaran PayPal belum selesai.' }, { status: 400 });
    }

    // Ambil metadata dari custom_id
    const customId = capture.purchase_units?.[0]?.custom_id;
    if (!customId) return NextResponse.json({ error: 'Data pesanan tidak ditemukan.' }, { status: 400 });

    const meta = JSON.parse(customId);
    const validated: ValidatedItem[] = meta.items;

    const order = await persistOrder({
      validated,
      subtotal: meta.subtotal,
      customerName: meta.customerName,
      customerPhone: meta.customerPhone,
      mode: meta.mode,
      tableNumber: meta.tableNumber || null,
      notes: meta.notes || null,
      paymentMethod: 'paypal',
      paymentRef: orderId,
    });

    return NextResponse.json({ orderNumber: order.orderNumber });
  } catch (err) {
    console.error('[paypal/capture-order]', err);
    return NextResponse.json({ error: 'Gagal memproses pembayaran.' }, { status: 500 });
  }
}
