import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dbQuery } from '@/lib/db-retry';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const auth = req.headers.get('x-admin-password');
  if (auth !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await dbQuery(() =>
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: { menuItem: { select: { name: true, category: true } } },
        },
      },
    })
  );
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { customerName, customerPhone, mode, tableNumber, notes, items } = body;

  const total: number = items.reduce(
    (sum: number, i: { unitPrice: number; quantity: number }) => sum + i.unitPrice * i.quantity,
    0,
  );

  const order = await dbQuery(() =>
    prisma.order.create({
      data: {
        customerName,
        customerPhone,
        mode,
        tableNumber,
        notes,
        total,
        items: {
          create: items.map((i: {
            menuItemId: string;
            quantity: number;
            unitPrice: number;
            addOns: object;
            note?: string;
          }) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            addOns: i.addOns,
            note: i.note ?? null,
          })),
        },
      },
      include: { items: true },
    })
  );

  return NextResponse.json(order, { status: 201 });
}
