import { NextResponse } from 'next/server';
import { validateAndPrice, isValidAUPhone } from '@/lib/checkout';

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
    const body = await req.json();
    const { customerName, customerPhone, mode, tableNumber, notes, items } = body;

    if (!customerName?.trim()) return NextResponse.json({ error: 'Nama pemesan wajib diisi.' }, { status: 400 });
    if (!isValidAUPhone(customerPhone)) return NextResponse.json({ error: 'Nomor HP Australia tidak valid.' }, { status: 400 });
    if (!Array.isArray(items) || items.length === 0) return NextResponse.json({ error: 'Keranjang kosong.' }, { status: 400 });

    const result = await validateAndPrice(items);
    if (!result) return NextResponse.json({ error: 'Item tidak valid.' }, { status: 422 });

    const { validated, subtotal } = result;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const token = await getPayPalToken();

    const ppRes = await fetch('https://api-m.sandbox.paypal.com/v2/checkout/orders', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: 'AUD',
            value: subtotal.toFixed(2),
            breakdown: {
              item_total: { currency_code: 'AUD', value: subtotal.toFixed(2) },
            },
          },
          items: validated.map((v) => ({
            name: v.name + (v.addOns.length ? ` (+${v.addOns.map((a) => a.label).join(', ')})` : ''),
            unit_amount: { currency_code: 'AUD', value: v.unitPrice.toFixed(2) },
            quantity: String(v.quantity),
          })),
          custom_id: JSON.stringify({
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            mode,
            tableNumber: tableNumber ?? '',
            notes: notes ?? '',
            items: validated,
            subtotal,
          }),
        }],
        application_context: {
          return_url: `${appUrl}/success`,
          cancel_url: `${appUrl}/cancel`,
          brand_name: 'Outback Smash Burgers',
          user_action: 'PAY_NOW',
        },
      }),
    });

    const ppOrder = await ppRes.json();
    const approveLink = ppOrder.links?.find((l: { rel: string; href: string }) => l.rel === 'approve')?.href;
    if (!approveLink) return NextResponse.json({ error: 'Gagal membuat order PayPal.' }, { status: 500 });

    return NextResponse.json({ url: approveLink });
  } catch (err) {
    console.error('[paypal/create-order]', err);
    return NextResponse.json({ error: 'Gagal membuat order PayPal.' }, { status: 500 });
  }
}
