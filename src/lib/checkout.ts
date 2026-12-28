import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { AddOn } from './types';

export interface IncomingCartItem {
  menuItemId: string;
  quantity: number;
  addOnIds: string[];
  note?: string;
}

export interface ValidatedItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number; // harga menu + add-ons (dari DB)
  addOns: AddOn[];
  note?: string | null;
}

/**
 * Validasi & hitung ulang harga SEPENUHNYA di server.
 * Frontend hanya mengirim ID; server ambil harga dari Prisma.
 * Return null kalau ada item tidak valid.
 */
export async function validateAndPrice(items: IncomingCartItem[]): Promise<{
  validated: ValidatedItem[];
  subtotal: number;
} | null> {
  const validated: ValidatedItem[] = [];
  let subtotal = 0;

  for (const line of items) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) return null;

    const menuItem = await prisma.menuItem.findUnique({ where: { id: line.menuItemId } });
    if (!menuItem || !menuItem.available) return null;

    // Ambil add-on dari DB, validasi id & availability
    // Coba by id (cuid dari DB) dulu; jika tidak ketemu coba by key (ID statis dari addons-data)
    const addOns: AddOn[] = [];
    for (const aoId of line.addOnIds ?? []) {
      let addon = await prisma.addOn.findUnique({ where: { id: aoId } });
      if (!addon) addon = await prisma.addOn.findUnique({ where: { key: aoId } });
      if (!addon || !addon.available) return null;
      addOns.push({ id: addon.id, label: addon.label, price: addon.price });
    }

    const unitPrice = menuItem.price + addOns.reduce((s, a) => s + a.price, 0);
    subtotal += unitPrice * line.quantity;
    validated.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      quantity: line.quantity,
      unitPrice,
      addOns,
      note: line.note ?? null,
    });
  }

  if (validated.length === 0) return null;
  if (subtotal <= 0) return null; // total wajib > $0

  return { validated, subtotal };
}

/**
 * Simpan pesanan ke database setelah pembayaran terkonfirmasi.
 */
export async function persistOrder(params: {
  validated: ValidatedItem[];
  subtotal: number;
  customerName: string;
  customerPhone: string;
  mode: string;
  tableNumber?: string | null;
  notes?: string | null;
  paymentMethod: 'stripe' | 'paypal' | 'simulation';
  paymentRef?: string | null;
}) {
  const { validated, subtotal, ...rest } = params;

  return prisma.order.create({
    data: {
      ...rest,
      total: subtotal,
      paymentStatus: 'paid',
      items: {
        create: validated.map((v) => ({
          menuItemId: v.menuItemId,
          quantity: v.quantity,
          unitPrice: v.unitPrice,
          addOns: v.addOns as unknown as Prisma.InputJsonValue,
          note: v.note ?? null,
        })),
      },
    },
    include: { items: { include: { menuItem: { select: { name: true } } } } },
  });
}

/**
 * Validasi nomor HP Australia: 04XXXXXXXX atau +614XXXXXXXX.
 */
export function isValidAUPhone(phone: string): boolean {
  const clean = phone.replace(/[\s-]/g, '');
  return /^(\+614|04)\d{8}$/.test(clean);
}
