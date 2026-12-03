import React, { useEffect, useState } from 'react';
import { MessageCircle, Search, User, X } from 'lucide-react';
import { useAdminApi } from './adminApi';
import { useStore } from '../context/StoreContext';
import type { Customer } from '../types';

export function AdminCustomers() {
  const { adminFetch } = useAdminApi();
  const { showToast } = useStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      setCustomers(await adminFetch<Customer[]>(`/api/admin/customers${qs}`));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load customers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search]);

  const openProfile = async (id: number) => {
    try {
      const full = await adminFetch<Customer>(`/api/admin/customers/${id}`);
      setSelected(full);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load customer profile.', 'error');
    }
  };

  const toWhatsappUrl = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (!digits) return '';
    const normalized = digits.startsWith('0') ? `2${digits}` : digits;
    return `https://wa.me/${normalized}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">Customers</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          View customer profiles, total spend, and order history.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, or WhatsApp..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
              <tr>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">WhatsApp</th>
                <th className="p-3.5">City</th>
                <th className="p-3.5 text-right">Orders</th>
                <th className="p-3.5 text-right">Total Spent</th>
                <th className="p-3.5">Last Order</th>
                <th className="p-3.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-zinc-500">
                    Customers appear automatically when orders are placed.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="p-3.5 font-semibold text-zinc-950 dark:text-white">{c.full_name}</td>
                    <td className="p-3.5 tabular-nums text-zinc-600 dark:text-zinc-300">{c.phone}</td>
                    <td className="p-3.5 tabular-nums text-zinc-600 dark:text-zinc-300">{c.whatsapp || c.phone}</td>
                    <td className="p-3.5 text-zinc-600 dark:text-zinc-300">
                      {c.city}, {c.governorate}
                    </td>
                    <td className="p-3.5 text-right tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
                      {c.orders_count}
                    </td>
                    <td className="p-3.5 text-right tabular-nums font-bold text-zinc-950 dark:text-white">
                      {c.total_spent.toLocaleString()} EGP
                    </td>
                    <td className="p-3.5 font-mono text-zinc-500">
                      {c.last_order_at ? c.last_order_at.slice(0, 10) : '-'}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openProfile(c.id)}
                        className="px-2.5 py-1.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[88vh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
                <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">{selected.full_name}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <div>
                  <p className="text-zinc-500">Contact</p>
                  <p className="font-semibold text-zinc-950 dark:text-white mt-0.5 tabular-nums">{selected.phone}</p>
                  <p className="text-zinc-500 tabular-nums">WA: {selected.whatsapp || selected.phone}</p>
                  {toWhatsappUrl(selected.whatsapp || selected.phone) && (
                    <a
                      href={toWhatsappUrl(selected.whatsapp || selected.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-1.5 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Message on WhatsApp</span>
                    </a>
                  )}
                </div>
                <div>
                  <p className="text-zinc-500">Address</p>
                  <p className="text-zinc-900 dark:text-zinc-100 mt-0.5">{selected.address}</p>
                  <p className="text-zinc-500">
                    {selected.city}, {selected.governorate}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Lifetime Spend</p>
                  <p className="font-display text-lg font-bold text-zinc-950 dark:text-white tabular-nums mt-0.5">
                    {selected.total_spent.toLocaleString()} EGP
                  </p>
                  <p className="text-zinc-500 tabular-nums">{selected.orders_count} order(s)</p>
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold text-zinc-950 dark:text-white mb-2">Order History</h3>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                  {selected.orders?.map((o) => (
                    <div key={o.id} className="p-3.5 flex items-center justify-between">
                      <div>
                        <p className="font-mono font-bold text-zinc-950 dark:text-white">{o.order_number}</p>
                        <p className="text-zinc-500 capitalize">
                          {o.order_status.replace(/_/g, ' ')} / {o.payment_method.toUpperCase()} / {o.created_at.slice(0, 10)}
                        </p>
                      </div>
                      <span className="font-bold tabular-nums text-zinc-950 dark:text-white">
                        {o.total_amount.toLocaleString()} EGP
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
