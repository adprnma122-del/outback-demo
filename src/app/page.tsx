import { prisma } from '@/lib/prisma';
import HomeClient from '@/components/HomeClient';
import { MenuItem, StoreSettings } from '@/lib/types';

export const dynamic = 'force-dynamic';

/** Retry sekali kalau Neon baru bangun (cold start ~2–4 detik). */
async function fetchWithRetry<T>(fn: () => Promise<T>, retries = 2, delay = 2000): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isColdStart = msg.includes('P1002') || msg.includes('Connection') || msg.includes('closed');
      if (isColdStart && i < retries - 1) {
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw err;
    }
  }
  throw new Error('fetchWithRetry: unreachable');
}

const DEFAULT_SETTINGS: StoreSettings = {
  name: 'Outback Smash Burgers',
  address: '12 Marine Parade, Bondi Beach NSW 2026',
  hours: 'Open 11am–10pm',
  primaryColor: '#D4A843',
  heroSubtitle: 'Bondi Beach, Sydney',
};

export default async function HomePage() {
  let dbError = false;
  let dbItems: Awaited<ReturnType<typeof prisma.menuItem.findMany>> = [];
  let dbSettings: Awaited<ReturnType<typeof prisma.storeSetting.findUnique>> = null;

  try {
    [dbItems, dbSettings] = await fetchWithRetry(() =>
      Promise.all([
        prisma.menuItem.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.storeSetting.findUnique({ where: { id: 'singleton' } }),
      ])
    );
  } catch {
    dbError = true;
  }

  const menuItems: MenuItem[] = dbItems.map((i) => ({
    id: i.id,
    name: i.name,
    description: i.description,
    price: i.price,
    category: i.category as MenuItem['category'],
    image: i.image,
    popular: i.popular,
    available: i.available,
  }));

  const settings: StoreSettings = dbSettings
    ? {
        name: dbSettings.name,
        address: dbSettings.address,
        hours: dbSettings.hours,
        primaryColor: dbSettings.primaryColor,
        heroSubtitle: dbSettings.heroSubtitle,
      }
    : DEFAULT_SETTINGS;

  return (
    <>
      {dbError && (
        <div className="bg-red-500/90 text-white text-center text-sm font-medium px-4 py-2">
          Database sedang tidak dapat dihubungi (Neon mungkin sedang bangun). Muat ulang halaman sebentar lagi.
        </div>
      )}
      <HomeClient menuItems={menuItems} settings={settings} />
    </>
  );
}
