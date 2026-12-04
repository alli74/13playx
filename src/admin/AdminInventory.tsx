import React, { useEffect, useState } from 'react';
import { Edit2, X } from 'lucide-react';
import { useAdminApi } from './adminApi';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from '../components/ResilientImage';
import type { InventoryLog } from '../types';

interface InventoryProductRow {
  id: number;
  name: string;
  sku: string;
  main_image: string;
  stock_quantity: number;
  low_stock_threshold: number;
  status: string;
  category_name: string | null;
}

export function AdminInventory() {
  const { adminFetch } = useAdminApi();
  const { showToast, refreshStore } = useStore();
  const [products, setProducts] = useState<InventoryProductRow[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adjusting, setAdjusting] = useState<InventoryProductRow | null>(null);
  const [newStock, setNewStock] = useState(0);
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [reason, setReason] = useState('Stock Restock');

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ products: InventoryProductRow[]; logs: InventoryLog[] }>('/api/admin/inventory');
      setProducts(data.products);
      setLogs(data.logs);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load inventory.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    setSaving(true);
    try {
      await adminFetch('/api/admin/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          productId: adjusting.id,
          newStock,
          lowStockThreshold,
          reason,
        }),
      });
      showToast(`Stock updated for ${adjusting.sku}.`);
      setAdjusting(null);
      await load();
      await refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to adjust stock.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">Inventory Control</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Monitor stock thresholds, adjust unit counts, and review automatic order-linked stock movements.
        </p>
      </div>

      {/* Mobile Inventory Cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="p-8 text-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            Loading inventory...
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            No products found in inventory.
          </div>
        ) : (
          products.map((p) => {
            const state =
              p.stock_quantity <= 0
                ? 'Out of Stock'
                : p.stock_quantity <= p.low_stock_threshold
                ? 'Low Stock'
                : 'Healthy';
            return (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
                    <ResilientImage src={p.main_image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-zinc-950 dark:text-white truncate">{p.name}</p>
                    <p className="text-[11px] font-mono text-zinc-500 truncate">
                      {p.sku} · {p.category_name || '-'}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      state === 'Out of Stock'
                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
                        : state === 'Low Stock'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                    }`}
                  >
                    {state}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs tabular-nums">
                  <div>
                    <span className="text-zinc-500">Stock: </span>
                    <strong className="text-zinc-950 dark:text-white">{p.stock_quantity}</strong>
                    <span className="text-zinc-400 ms-2">(Alert ≤ {p.low_stock_threshold})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAdjusting(p);
                      setNewStock(p.stock_quantity);
                      setLowStockThreshold(p.low_stock_threshold ?? 5);
                      setReason('Stock Restock');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Adjust</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Inventory Table */}
      <div className="hidden md:block rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-right">Available Stock</th>
                <th className="p-3.5 text-right">Alert Threshold</th>
                <th className="p-3.5">State</th>
                <th className="p-3.5 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    Loading inventory...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    No products found in inventory.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const state =
                    p.stock_quantity <= 0
                      ? 'Out of Stock'
                      : p.stock_quantity <= p.low_stock_threshold
                      ? 'Low Stock'
                      : 'Healthy';
                  return (
                    <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                      <td className="p-3.5 flex items-center gap-3">
                        <div className="w-9 h-9 rounded bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
                          <ResilientImage src={p.main_image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-semibold text-zinc-950 dark:text-white">{p.name}</span>
                      </td>
                      <td className="p-3.5 font-mono text-zinc-500">{p.sku}</td>
                      <td className="p-3.5 text-zinc-600 dark:text-zinc-300">{p.category_name || '-'}</td>
                      <td className="p-3.5 text-right font-bold tabular-nums text-zinc-950 dark:text-white">
                        {p.stock_quantity}
                      </td>
                      <td className="p-3.5 text-right tabular-nums text-zinc-500">{p.low_stock_threshold}</td>
                      <td className="p-3.5">
                        <span
                          className={`font-semibold ${
                            state === 'Out of Stock'
                              ? 'text-red-600 dark:text-red-400'
                              : state === 'Low Stock'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {state}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAdjusting(p);
                            setNewStock(p.stock_quantity);
                            setLowStockThreshold(p.low_stock_threshold ?? 5);
                            setReason('Stock Restock');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Adjust</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement Log */}
      <div className="p-4 sm:p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <h2 className="font-display text-base font-bold text-zinc-950 dark:text-white mb-4">Stock Movement History</h2>
        {logs.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4">No stock adjustments or order deductions recorded yet.</p>
        ) : (
          <>
            <div className="md:hidden space-y-2.5">
              {logs.map((l) => (
                <div key={l.id} className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-950 dark:text-white truncate">{l.product_name}</span>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        l.change_amount < 0 ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      {l.change_amount > 0 ? `+${l.change_amount}` : l.change_amount} → {l.new_stock}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                    <span className="truncate">{l.reason}</span>
                    <span className="font-mono shrink-0">{l.created_at.slice(0, 10)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3 text-right">Change</th>
                    <th className="py-2 pr-3 text-right">New Stock</th>
                    <th className="py-2 pr-3">Reason</th>
                    <th className="py-2">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5 pr-3 font-mono text-zinc-500">{l.created_at.slice(0, 16)}</td>
                      <td className="py-2.5 pr-3 font-medium text-zinc-900 dark:text-zinc-100">
                        {l.product_name} <span className="font-mono text-zinc-400">({l.product_sku})</span>
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-right font-mono font-bold tabular-nums ${
                          l.change_amount < 0 ? 'text-red-600' : 'text-emerald-600'
                        }`}
                      >
                        {l.change_amount > 0 ? `+${l.change_amount}` : l.change_amount}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-800 dark:text-zinc-200">
                        {l.new_stock}
                      </td>
                      <td className="py-2.5 pr-3 text-zinc-600 dark:text-zinc-300">{l.reason}</td>
                      <td className="py-2.5 font-mono text-zinc-500">{l.reference_id || l.actor_name || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {adjusting && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleAdjust}
            className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">Adjust Stock</h3>
              <button type="button" onClick={() => setAdjusting(null)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              {adjusting.name} ({adjusting.sku}) / Current: <strong>{adjusting.stock_quantity}</strong>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  New Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm tabular-nums text-zinc-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Alert Threshold
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm tabular-nums text-zinc-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Reason</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjusting(null)}
                className="px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg font-display font-bold text-xs text-zinc-950 cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                {saving ? 'Saving...' : 'Save Stock'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
