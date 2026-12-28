'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, UtensilsCrossed, Settings, LogOut, RefreshCw,
  Plus, Pencil, Trash2, Check, ChevronRight, Circle, Sparkles,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AddOn { id: string; label: string; price: number; }

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  addOns: AddOn[];
  note?: string;
  menuItem: { name: string; category: string };
}

interface Order {
  id: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
  mode: string;
  tableNumber?: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  popular: boolean;
  available: boolean;
  sortOrder: number;
}

interface Topping {
  id: string;
  key: string;
  label: string;
  price: number;
  category: string;
  available: boolean;
  sortOrder: number;
}

interface StoreSettings {
  name: string;
  address: string;
  hours: string;
  primaryColor: string;
  heroSubtitle: string;
}

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_NEXT: Record<Order['status'], Order['status'] | null> = {
  PENDING: 'PREPARING', PREPARING: 'READY', READY: 'COMPLETED', COMPLETED: null, CANCELLED: null,
};
const STATUS_LABEL: Record<Order['status'], string> = {
  PENDING: 'Pending', PREPARING: 'Preparing', READY: 'Ready', COMPLETED: 'Completed', CANCELLED: 'Cancelled',
};
const STATUS_COLOR: Record<Order['status'], string> = {
  PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  PREPARING: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  READY: 'bg-green-500/20 text-green-400 border-green-500/30',
  COMPLETED: 'bg-white/10 text-white/40 border-white/10',
  CANCELLED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const CATEGORIES = ['Smash Burgers', 'Loaded Fries', 'Cold Drinks', 'Shakes'];

// ─── Tab: Live Orders ─────────────────────────────────────────────────────────

function OrdersTab({ password }: { password: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Order['status'] | 'ALL'>('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch('/api/orders', { headers: { 'x-admin-password': password } });
    if (r.ok) setOrders(await r.json());
    setLoading(false);
  }, [password]);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [load]);

  const advance = async (id: string, next: Order['status']) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ status: next }),
    });
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: next } : o));
  };

  const visible = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);
  const counts = orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] ?? 0) + 1; return acc; }, {} as Record<string, number>);

  // Kelompokkan per hari
  const groupByDay = (list: Order[]) => {
    const groups: Record<string, Order[]> = {};
    list.forEach((o) => {
      const d = new Date(o.createdAt);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      let label: string;
      if (d.toDateString() === today.toDateString()) {
        label = 'Hari Ini';
      } else if (d.toDateString() === yesterday.toDateString()) {
        label = 'Kemarin';
      } else {
        label = d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      }
      if (!groups[label]) groups[label] = [];
      groups[label].push(o);
    });
    return groups;
  };

  const grouped = groupByDay(visible);
  const dayKeys = Object.keys(grouped);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-display text-xl font-bold">Live Orders</h2>
          <p className="text-white/40 text-xs mt-0.5">{orders.length} total pesanan</p>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>
      <div className="flex gap-2 flex-wrap mb-5">
        {(['ALL', 'PENDING', 'PREPARING', 'READY', 'COMPLETED'] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${filter === s ? 'bg-[#D4A843] text-black border-[#D4A843]' : 'bg-transparent text-white/50 border-white/10 hover:border-white/30'}`}>
            {s === 'ALL' ? `All (${orders.length})` : `${STATUS_LABEL[s]} (${counts[s] ?? 0})`}
          </button>
        ))}
      </div>
      {loading && orders.length === 0 ? (
        <div className="text-center py-16 text-white/30">Loading orders…</div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16 text-white/30">Belum ada pesanan.</div>
      ) : (
        <div className="space-y-8">
          {dayKeys.map((day) => (
            <div key={day}>
              {/* Label hari */}
              <div className="flex items-center gap-3 mb-4">
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${day === 'Hari Ini' ? 'bg-[#D4A843] text-black' : 'bg-white/10 text-white/60'}`}>
                  {day}
                </div>
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-xs text-white/30">{grouped[day].length} pesanan</span>
              </div>
              {/* Grid pesanan */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {grouped[day].map((order) => (
                  <motion.div key={order.id} layout className="bg-[#1A1A1A] rounded-2xl border border-white/5 overflow-hidden">
                    <div className="px-4 pt-4 pb-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{order.customerName}</p>
                        <p className="text-white/40 text-xs">{order.customerPhone}</p>
                        <p className="text-white/30 text-xs mt-0.5">
                          {order.mode === 'dine-in' ? `Dine-In · Table ${order.tableNumber}` : 'Pickup'}
                          {' · '}
                          {new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_COLOR[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </div>
                    <div className="px-4 pb-3 space-y-2 border-t border-white/5 pt-3">
                      {order.items.map((item) => (
                        <div key={item.id}>
                          <div className="flex justify-between text-sm">
                            <span className="text-white/80">{item.quantity}× {item.menuItem.name}</span>
                            <span className="text-white/50">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                          </div>
                          {item.addOns?.length > 0 && (
                            <div className="pl-3 mt-0.5 space-y-0.5">
                              {item.addOns.map((ao) => (
                                <p key={ao.id} className="text-xs text-white/35">+ {ao.label}</p>
                              ))}
                            </div>
                          )}
                          {item.note && <p className="text-xs text-white/30 italic pl-3">📝 {item.note}</p>}
                        </div>
                      ))}
                      {order.notes && (
                        <p className="text-xs text-white/30 italic pt-1 border-t border-white/5">📝 {order.notes}</p>
                      )}
                    </div>
                    <div className="px-4 py-3 bg-[#242424] flex items-center justify-between">
                      <span className="font-bold text-[#D4A843]">${order.total.toFixed(2)}</span>
                      {STATUS_NEXT[order.status] && (
                        <motion.button whileTap={{ scale: 0.95 }}
                          onClick={() => advance(order.id, STATUS_NEXT[order.status]!)}
                          className="flex items-center gap-1.5 bg-[#D4A843] hover:bg-[#C8891A] text-black text-xs font-bold px-3 py-2 rounded-lg transition-colors">
                          {STATUS_NEXT[order.status] === 'COMPLETED' ? <Check size={12} /> : <ChevronRight size={12} />}
                          Mark {STATUS_LABEL[STATUS_NEXT[order.status]!]}
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Tab: Manage Menu ─────────────────────────────────────────────────────────

function MenuTab({ password }: { password: string }) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const blank = { name: '', description: '', price: 0, category: 'Smash Burgers', image: '', popular: false, available: true };
  const [form, setForm] = useState(blank);

  const load = useCallback(async () => {
    const r = await fetch('/api/menu');
    if (r.ok) setItems(await r.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (editing) {
      await fetch(`/api/menu/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(form),
      });
    }
    setEditing(null); setAdding(false); setForm(blank); load();
  };

  const toggleAvail = async (item: MenuItem) => {
    const r = await fetch(`/api/menu/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ available: !item.available }),
    });
    if (r.ok) {
      const updated = await r.json();
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, available: updated.available } : i));
    } else {
      const d = await r.json().catch(() => ({ error: '' }));
      alert('Gagal menyimpan menu: ' + (d.error || r.status));
      load();
    }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    await fetch(`/api/menu/${id}`, { method: 'DELETE', headers: { 'x-admin-password': password } });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const startEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({ name: item.name, description: item.description, price: item.price, category: item.category, image: item.image, popular: item.popular, available: item.available });
    setAdding(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-bold">Manage Menu</h2>
        <motion.button whileTap={{ scale: 0.96 }}
          onClick={() => { setEditing(null); setForm(blank); setAdding(true); }}
          className="flex items-center gap-1.5 bg-[#D4A843] text-black text-xs font-bold px-4 py-2.5 rounded-xl">
          <Plus size={13} /> Add Item
        </motion.button>
      </div>
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5">
            <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-[#D4A843]/30 space-y-3">
              <h3 className="font-semibold text-sm text-[#D4A843] mb-1">{editing ? 'Edit Item' : 'New Item'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="input-admin" />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-admin">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) })} placeholder="Price (AUD)" className="input-admin" step="0.10" />
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image URL" className="input-admin" />
              </div>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="input-admin w-full resize-none" />
              <div className="flex items-center gap-4 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })} className="accent-[#D4A843]" />
                  <span className="text-white/60">Popular</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} className="accent-[#D4A843]" />
                  <span className="text-white/60">Available</span>
                </label>
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => { setAdding(false); setEditing(null); }} className="px-4 py-2 text-xs text-white/40 hover:text-white transition-colors">Cancel</button>
                <motion.button whileTap={{ scale: 0.97 }} onClick={save} className="bg-[#D4A843] text-black text-xs font-bold px-5 py-2 rounded-xl">
                  {editing ? 'Save Changes' : 'Add to Menu'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {CATEGORIES.map((cat) => {
        const catItems = items.filter((i) => i.category === cat);
        if (!catItems.length) return null;
        return (
          <div key={cat} className="mb-6">
            <p className="text-xs uppercase tracking-widest text-white/30 font-medium mb-3">{cat}</p>
            <div className="space-y-2">
              {catItems.map((item) => (
                <div key={item.id} className="bg-[#1A1A1A] rounded-xl px-4 py-3 flex items-center gap-3 border border-white/5">
                  <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-white/5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-white/40 text-xs">${item.price.toFixed(2)} · {cat}</p>
                  </div>
                  <button onClick={() => toggleAvail(item)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full border transition-colors ${item.available ? 'bg-green-500/15 border-green-500/30 text-green-400' : 'bg-red-500/15 border-red-500/30 text-red-400'}`}>
                    <Circle size={7} className={item.available ? 'fill-green-400' : 'fill-red-400'} />
                    {item.available ? 'Available' : 'Sold Out'}
                  </button>
                  <button onClick={() => startEdit(item)} className="p-1.5 text-white/30 hover:text-[#D4A843] transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => del(item.id)} className="p-1.5 text-white/30 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

// ─── Tab: Manage Toppings ─────────────────────────────────────────────────────

function ToppingsTab({ password }: { password: string }) {
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Topping | null>(null);
  const blank = { label: '', price: 0, category: 'Smash Burgers', key: '' };
  const [form, setForm] = useState(blank);

  const load = useCallback(async () => {
    const r = await fetch('/api/addons');
    if (r.ok) setToppings(await r.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const payload = {
      label: form.label,
      price: form.price,
      category: form.category,
      key: form.key || form.label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      available: true,
      sortOrder: toppings.length + 1,
    };
    if (editing) {
      await fetch(`/api/addons/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify({ label: form.label, price: form.price, category: form.category }),
      });
    } else {
      await fetch('/api/addons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(payload),
      });
    }
    setAdding(false); setEditing(null); setForm(blank); load();
  };

  const toggleAvail = async (t: Topping) => {
    const r = await fetch(`/api/addons/${t.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ available: !t.available }),
    });
    if (r.ok) {
      const updated = await r.json();
      setToppings((prev) => prev.map((x) => x.id === t.id ? { ...x, available: updated.available } : x));
    } else {
      const d = await r.json().catch(() => ({ error: '' }));
      alert('Gagal menyimpan topping: ' + (d.error || r.status));
      load();
    }
  };

  const del = async (id: string) => {
    if (!confirm('Hapus topping ini?')) return;
    await fetch(`/api/addons/${id}`, { method: 'DELETE', headers: { 'x-admin-password': password } });
    setToppings((prev) => prev.filter((x) => x.id !== id));
  };

  const startEdit = (t: Topping) => {
    setEditing(t);
    setForm({ label: t.label, price: t.price, category: t.category, key: t.key });
    setAdding(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-display text-xl font-bold">Manage Toppings</h2>
          <p className="text-white/40 text-xs mt-1">Topping Sold Out tidak muncul di halaman pemesanan.</p>
        </div>
        <motion.button whileTap={{ scale: 0.96 }}
          onClick={() => { setEditing(null); setForm(blank); setAdding(true); }}
          className="flex items-center gap-1.5 bg-[#D4A843] text-black text-xs font-bold px-4 py-2.5 rounded-xl">
          <Plus size={13} /> Tambah Topping
        </motion.button>
      </div>
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5">
            <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-[#D4A843]/30 space-y-3">
              <h3 className="font-semibold text-sm text-[#D4A843]">{editing ? 'Edit Topping' : 'Topping Baru'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="Nama topping" className="input-admin sm:col-span-2" />
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                  placeholder="Harga AUD" className="input-admin" step="0.50" />
              </div>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-admin w-full">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="flex gap-2 justify-end">
                <button onClick={() => { setAdding(false); setEditing(null); }} className="px-4 py-2 text-xs text-white/40 hover:text-white transition-colors">Batal</button>
                <motion.button whileTap={{ scale: 0.97 }} onClick={save}
                  disabled={!form.label.trim()}
                  className="bg-[#D4A843] disabled:bg-white/10 disabled:text-white/30 text-black text-xs font-bold px-5 py-2 rounded-xl">
                  {editing ? 'Simpan' : 'Tambah'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {CATEGORIES.map((cat) => {
        const catToppings = toppings.filter((t) => t.category === cat);
        if (!catToppings.length) return null;
        return (
          <div key={cat} className="mb-6">
            <p className="text-xs uppercase tracking-widest text-white/30 font-medium mb-3">{cat}</p>
            <div className="space-y-2">
              {catToppings.map((t) => (
                <div key={t.id} className={`bg-[#1A1A1A] rounded-xl px-4 py-3 flex items-center gap-3 border transition-colors ${!t.available ? 'border-red-500/20' : 'border-white/5'}`}>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${!t.available ? 'text-white/40 line-through' : ''}`}>{t.label}</p>
                    <p className="text-white/40 text-xs">+${t.price.toFixed(2)} · {cat}</p>
                  </div>
                  <button onClick={() => toggleAvail(t)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full border transition-colors flex-shrink-0 ${t.available ? 'bg-green-500/15 border-green-500/30 text-green-400' : 'bg-red-500/15 border-red-500/30 text-red-400'}`}>
                    <Circle size={7} className={t.available ? 'fill-green-400' : 'fill-red-400'} />
                    {t.available ? 'Available' : 'Sold Out'}
                  </button>
                  <button onClick={() => startEdit(t)} className="p-1.5 text-white/30 hover:text-[#D4A843] transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => del(t.id)} className="p-1.5 text-white/30 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

// ─── Tab: Store Settings ──────────────────────────────────────────────────────

function SettingsTab({ password }: { password: string }) {
  const [form, setForm] = useState<StoreSettings>({ name: '', address: '', hours: '', primaryColor: '#D4A843', heroSubtitle: '' });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then((d) => { if (d) setForm(d); setLoading(false); });
  }, []);

  const save = async () => {
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify(form),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (loading) return <div className="text-center py-16 text-white/30">Loading…</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-lg">
      <h2 className="font-display text-xl font-bold mb-6">Store Settings</h2>
      <div className="bg-[#1A1A1A] rounded-2xl border border-white/5 p-5 space-y-4">
        {([
          { key: 'name', label: 'Restaurant Name', placeholder: 'Outback Smash Burgers' },
          { key: 'address', label: 'Address', placeholder: '12 Marine Parade, Bondi Beach NSW 2026' },
          { key: 'hours', label: 'Opening Hours', placeholder: 'Open 11am-10pm' },
          { key: 'heroSubtitle', label: 'Hero Subtitle', placeholder: 'Bondi Beach, Sydney' },
        ] as const).map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="text-xs uppercase tracking-widest text-white/40 font-medium block mb-1.5">{label}</label>
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder} className="input-admin w-full" />
          </div>
        ))}
        <div>
          <label className="text-xs uppercase tracking-widest text-white/40 font-medium block mb-1.5">Brand Colour</label>
          <div className="flex items-center gap-3">
            <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-white/10 p-0.5" />
            <input value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              placeholder="#D4A843" className="input-admin flex-1" />
            <span className="w-8 h-8 rounded-lg border border-white/10 flex-shrink-0" style={{ backgroundColor: form.primaryColor }} />
          </div>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} onClick={save}
          className={`w-full font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 ${saved ? 'bg-green-500 text-white' : 'bg-[#D4A843] hover:bg-[#C8891A] text-black'}`}>
          {saved ? <><Check size={16} /> Saved!</> : 'Save Settings'}
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── Main Admin Page ──────────────────────────────────────────────────────────

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState('');
  const [pwError, setPwError] = useState(false);
  const [tab, setTab] = useState<'orders' | 'menu' | 'toppings' | 'settings'>('orders');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('admin_pw');
    if (saved) { setPassword(saved); setAuthed(true); }
  }, []);

  const login = () => {
    fetch('/api/settings', { headers: { 'x-admin-password': pw } }).then((r) => {
      if (r.ok) {
        sessionStorage.setItem('admin_pw', pw);
        setPassword(pw);
        setAuthed(true);
      } else {
        setPwError(true);
        setTimeout(() => setPwError(false), 2000);
      }
    });
  };

  const logout = () => {
    sessionStorage.removeItem('admin_pw');
    setAuthed(false);
    setPw('');
    setPassword('');
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm bg-[#1A1A1A] rounded-2xl p-8 border border-white/5 shadow-2xl">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🔐</div>
            <h1 className="font-display text-2xl font-bold">Admin</h1>
            <p className="text-white/40 text-sm mt-1">Outback Smash Burgers</p>
          </div>
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="Enter admin password"
            className={`w-full bg-[#242424] border ${pwError ? 'border-red-500' : 'border-white/10'} focus:border-[#D4A843]/50 text-white placeholder-white/25 text-sm px-4 py-3.5 rounded-xl outline-none transition-colors mb-4`}
          />
          {pwError && <p className="text-red-400 text-xs mb-3 text-center">Incorrect password</p>}
          <motion.button whileTap={{ scale: 0.97 }} onClick={login}
            className="w-full bg-[#D4A843] hover:bg-[#C8891A] text-black font-bold py-3.5 rounded-xl text-sm transition-colors">
            Sign In
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      <div className="fixed top-0 left-0 right-0 z-30 bg-[#0D0D0D]/90 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-display font-bold text-lg">
            <span className="text-white">Outback</span>
            <span className="text-[#D4A843]"> Admin</span>
          </span>
          <div className="flex items-center gap-1">
            {(['orders', 'menu', 'toppings', 'settings'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${tab === t ? 'bg-[#D4A843] text-black' : 'text-white/50 hover:text-white hover:bg-white/5'}`}>
                {t === 'orders' && <ShoppingBag size={13} />}
                {t === 'menu' && <UtensilsCrossed size={13} />}
                {t === 'toppings' && <Sparkles size={13} />}
                {t === 'settings' && <Settings size={13} />}
                <span className="hidden sm:inline capitalize">
                  {t === 'orders' ? 'Live Orders' : t === 'menu' ? 'Menu' : t === 'toppings' ? 'Toppings' : 'Settings'}
                </span>
              </button>
            ))}
            <button onClick={logout} className="p-2 ml-2 text-white/30 hover:text-red-400 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="pt-14 max-w-7xl mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {tab === 'orders' && <OrdersTab key="orders" password={password} />}
          {tab === 'menu' && <MenuTab key="menu" password={password} />}
          {tab === 'toppings' && <ToppingsTab key="toppings" password={password} />}
          {tab === 'settings' && <SettingsTab key="settings" password={password} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
