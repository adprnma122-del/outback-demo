import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dbQuery } from '@/lib/db-retry';

export const dynamic = 'force-dynamic';

export async function GET() {
  const addons = await dbQuery(() =>
    prisma.addOn.findMany({ orderBy: { sortOrder: 'asc' } })
  );
  return NextResponse.json(addons);
}

export async function POST(req: Request) {
  const auth = req.headers.get('x-admin-password');
  if (auth !== process.env.ADMIN_PASSWORD)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const addon = await prisma.addOn.create({ data: body });
  return NextResponse.json(addon, { status: 201 });
}
