import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dbQuery } from '@/lib/db-retry';

export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await dbQuery(() =>
    prisma.menuItem.findMany({ orderBy: { sortOrder: 'asc' } })
  );
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = req.headers.get('x-admin-password');
  if (auth !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const item = await prisma.menuItem.create({ data: body });
  return NextResponse.json(item, { status: 201 });
}
