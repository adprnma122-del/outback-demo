import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { persistOrder, ValidatedItem } from '@/lib/checkout';

export const config = { api: { bodyParser: false } };

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });
  const sig = req.headers.get('stripe-signature') ?? '';
  const rawBody = Buffer.from(await req.arrayBuffer());

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('[stripe/webhook] signature fail', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== 'paid') return NextResponse.json({ received: true });

    const m = session.metadata!;
    const validated: ValidatedItem[] = JSON.parse(m.items);

    await persistOrder({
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
  }

  return NextResponse.json({ received: true });
}
