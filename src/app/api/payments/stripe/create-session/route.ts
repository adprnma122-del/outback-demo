import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { validateAndPrice, isValidAUPhone } from '@/lib/checkout';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, mode, tableNumber, notes, items } = body;

    // ── Validasi input ──────────────────────────────────────────────────────
    if (!customerName?.trim()) return NextResponse.json({ error: 'Nama pemesan wajib diisi.' }, { status: 400 });
    if (!isValidAUPhone(customerPhone)) return NextResponse.json({ error: 'Nomor HP Australia tidak valid.' }, { status: 400 });
    if (!Array.isArray(items) || items.length === 0) return NextResponse.json({ error: 'Keranjang kosong.' }, { status: 400 });

    // ── Validasi & hitung harga dari DB ─────────────────────────────────────
    const result = await validateAndPrice(items);
    if (!result) return NextResponse.json({ error: 'Item tidak valid atau harga tidak cocok.' }, { status: 422 });

    const { validated, subtotal } = result;

    // ── Buat Stripe Checkout Session ────────────────────────────────────────
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = validated.map((v) => ({
      price_data: {
        currency: 'aud',
        product_data: {
          name: v.name,
          description: v.addOns.length > 0
            ? `Add-ons: ${v.addOns.map((a) => a.label).join(', ')}`
            : undefined,
        },
        unit_amount: Math.round(v.unitPrice * 100), // cents
      },
      quantity: v.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
      metadata: {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        orderMode: mode,
        tableNumber: tableNumber ?? '',
        notes: notes ?? '',
        items: JSON.stringify(validated),
        subtotal: subtotal.toString(),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('[stripe/create-session]', err);
    return NextResponse.json({ error: 'Gagal membuat sesi pembayaran.' }, { status: 500 });
  }
}
