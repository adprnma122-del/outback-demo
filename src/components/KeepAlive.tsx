'use client';

import { useEffect } from 'react';

/**
 * Komponen invisible — ping /api/ping tiap 4 menit
 * agar Neon tidak pause dan koneksi selalu hangat.
 * Taruh sekali di layout root atau HomeClient.
 */
export default function KeepAlive() {
  useEffect(() => {
    const ping = () => fetch('/api/ping').catch(() => {});
    ping(); // langsung saat load
    const id = setInterval(ping, 4 * 60 * 1000); // setiap 4 menit
    return () => clearInterval(id);
  }, []);

  return null;
}
