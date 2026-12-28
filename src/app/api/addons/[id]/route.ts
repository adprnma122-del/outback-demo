import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dbQuery } from '@/lib/db-retry';

export const dynamic = 'force-dynamic';

function auth(req: Request) {
  return req.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const addon = await dbQuery(() =>
      prisma.addOn.update({ where: { id: params.id }, data: body })
    );
    return NextResponse.json(addon);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  if (!auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await dbQuery(() => prisma.addOn.delete({ where: { id: params.id } }));
  return NextResponse.json({ ok: true });
}
