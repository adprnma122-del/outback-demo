/**
 * Jalankan query Prisma dengan retry otomatis.
 * Neon serverless bisa pause setelah idle — cold start butuh 2–4 detik.
 * Helper ini retry sekali setelah delay kalau error menandakan koneksi terputus.
 */
export async function dbQuery<T>(fn: () => Promise<T>, retries = 2, delayMs = 2500): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('P1002') ||          // Neon timeout
        msg.includes('Connection') ||
        msg.includes('closed') ||
        msg.includes('ECONNRESET') ||
        msg.includes('socket');
      if (isTransient && i < retries - 1) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw new Error('dbQuery: unreachable');
}
