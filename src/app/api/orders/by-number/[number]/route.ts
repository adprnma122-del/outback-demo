import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createHmac } from 'crypto';

export const dynamic = 'force-dynamic';

/** Kode verifikasi deterministik — dibangkitkan dari data order + secret.
 *  Format: OB-0042-261228-A3F9B2C1
 *  Tidak bisa ditebak tanpa RECEIPT_SECRET, tidak perlu kolom DB tambahan. */
function generateReceiptCode(orderNumber: number, total: number, createdAt: Date): string {
  const secret = process.env.RECEIPT_SECRET ?? process.env.ADMIN_PASSWORD ?? 'outback-receipt';
  const payload = `${orderNumber}:${total.toFixed(2)}:${createdAt.toISOString()}`;
  const hash = createHmac('sha256', secret).update(payload).digest('hex').slice(0, 8).toUpperCase();
  const d = createdAt;
  const date = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `OB-${String(orderNumber).padStart(4, '0')}-${date}-${hash}`;
}

export async function GET(
  _req: Request,
  { params }: { params: { number: string } }
) {
  const num = parseInt(params.number);
  if (isNaN(num)) return NextResponse.json({ error: 'Invalid order number' }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { orderNumber: num },
    include: {
      items: {
        include: { menuItem: { select: { name: true } } },
      },
    },
  });

  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    total: order.total,
    mode: order.mode,
    tableNumber: order.tableNumber,
    notes: order.notes,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
    receiptCode: generateReceiptCode(order.orderNumber, order.total, order.createdAt),
    items: order.items.map((i) => ({
      name: i.menuItem.name,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      addOns: i.addOns as { id: string; label: string; price: number }[],
      note: i.note,
    })),
  });
}
