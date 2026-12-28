import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dbQuery } from '@/lib/db-retry';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // Endpoint ini dipakai untuk verifikasi login admin — WAJIB cek password.
  const auth = req.headers.get('x-admin-password');
  if (auth !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const settings = await dbQuery(() =>
    prisma.storeSetting.findUnique({ where: { id: 'singleton' } })
  );
  return NextResponse.json(settings);
}

export async function PATCH(req: Request) {
  const auth = req.headers.get('x-admin-password');
  if (auth !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const settings = await dbQuery(() =>
    prisma.storeSetting.update({
      where: { id: 'singleton' },
      data: {
        name: body.name,
        address: body.address,
        hours: body.hours,
        primaryColor: body.primaryColor,
        heroSubtitle: body.heroSubtitle,
      },
    })
  );
  return NextResponse.json(settings);
}
