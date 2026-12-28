import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { persistOrder, ValidatedItem } from '@/lib/checkout';

export const dynamic = 'force-dynamic';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/payments/stripe/session?session_id=xxx
 * - Verifikasi sesi Stripe
 * - Kalau belum ada order dengan paymentRef ini, simpan ke DB (idempoten)
 * - Return orderNumber
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('session_id');
  if (!sessionId) return NextResponse.json({ error: 'session_id required' }, { status: 400 });

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Pembayaran belum selesai.' }, { status: 402 });
    }

    // Idempoten: cek sudah tersimpan belum
    const existing = await prisma.order.findFirst({
      where: { paymentRef: session.payment_intent as string },
    });
    if (existing) {
      return NextResponse.json({ orderNumber: existing.orderNumber });
    }

    // Belum ada → simpan (webhook mungkin lambat)
    const m = session.metadata!;
    const validated: ValidatedItem[] = JSON.parse(m.items);
    const order = await persistOrder({
      validated,
      subtotal: parseFloat(m.subtotal),
      customerName: m.customerName,
      customerPhone: m.customerPhone,
      mode: m.orderMode,
      tableNumber: m.tableNumber || null,
      notes: m.notes || null,
      paymentMethod: 'stripe',
      paymentRef: session.payment_intent as string,
    });

    return NextResponse.json({ orderNumber: order.orderNumber });
  } catch (err) {
    console.error('[stripe/session]', err);
    return NextResponse.json({ error: 'Gagal memverifikasi sesi.' }, { status: 500 });
  }
}
