import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useAdminApi } from './adminApi';
import { useStore } from '../context/StoreContext';

interface ReportsData {
  salesByDay: Array<Record<string, unknown>>;
  ordersSummary: Array<Record<string, unknown>>;
  paymentMethods: Array<Record<string, unknown>>;
  topProducts: Array<Record<string, unknown>>;
  customersReport: Array<Record<string, unknown>>;
  inventoryReport: Array<Record<string, unknown>>;
}

type ReportTab = 'sales' | 'orders' | 'products' | 'customers' | 'inventory' | 'payments';

export function AdminReports() {
  const { adminFetch } = useAdminApi();
  const { showToast } = useStore();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [tab, setTab] = useState<ReportTab>('sales');
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      setData(await adminFetch<ReportsData>(`/api/admin/reports?${qs.toString()}`));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load reports.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [from, to]);

  const activeRows: Array<Record<string, unknown>> = !data
    ? []
    : tab === 'sales'
    ? data.salesByDay
    : tab === 'orders'
    ? data.ordersSummary
    : tab === 'products'
    ? data.topProducts
    : tab === 'customers'
    ? data.customersReport
    : tab === 'inventory'
    ? data.inventoryReport
    : data.paymentMethods;

  const downloadCsv = () => {
    if (activeRows.length === 0) return;
    const headers = Object.keys(activeRows[0]);
    const csvLines = [
      headers.join(','),
      ...activeRows.map((row) =>
        headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `13playx-${tab}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">Reports & Analytics</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Filter business metrics by date range and export live CSV spreadsheets.
          </p>
        </div>
        <button
          type="button"
          disabled={activeRows.length === 0}
          onClick={downloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-display font-bold text-xs text-zinc-950 cursor-pointer disabled:opacity-40"
          style={{ backgroundColor: 'var(--brand-accent)' }}
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters & Report Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap gap-1">
          {(
            [
              ['sales', 'Sales'],
              ['orders', 'Orders'],
              ['products', 'Best Sellers'],
              ['customers', 'Customers'],
              ['inventory', 'Inventory'],
              ['payments', 'Payments'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === key
                  ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white"
          />
          <span className="text-zinc-400">→</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-xs text-zinc-500">Loading analytics report...</div>
          ) : activeRows.length === 0 ? (
            <div className="p-12 text-center text-xs text-zinc-500">
              No records found for this report in the selected period.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <tr>
                  {Object.keys(activeRows[0]).map((col) => (
                    <th key={col} className="p-3.5 capitalize">
                      {col.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {activeRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    {Object.values(row).map((val, cIdx) => (
                      <td key={cIdx} className="p-3.5 tabular-nums text-zinc-800 dark:text-zinc-200">
                        {val === null || val === undefined ? '-' : String(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
