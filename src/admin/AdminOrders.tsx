import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  MessageCircle,
  Search,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useAdminApi } from './adminApi';
import { useStore } from '../context/StoreContext';
import { getOrderStatusLabel } from '../i18n';
import { OrderReportModal } from '../components/OrderReportModal';
import type { Order, OrderStatus } from '../types';

const ORDER_STATUSES: OrderStatus[] = [
  'new',
  'pending_payment',
  'payment_pending_verification',
  'paid',
  'processing',
  'ready_for_shipping',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export function AdminOrders() {
  const { adminFetch } = useAdminApi();
  const { showToast, refreshStore, lang, t, adminUser } = useStore();
  const isAr = lang === 'ar';
  const isSuperAdmin = adminUser?.role === 'super_admin';
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedOrderNum, setCopiedOrderNum] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [reportOrder, setReportOrder] = useState<Order | null>(null);
  const [deleteTargetOrder, setDeleteTargetOrder] = useState<Order | null>(null);
  const [confirmTestDelete, setConfirmTestDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [internalNotes, setInternalNotes] = useState('');
  const [shippingCarrier, setShippingCarrier] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingNote, setTrackingNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (paymentFilter !== 'all') qs.set('paymentMethod', paymentFilter);
      if (dateFrom) qs.set('dateFrom', dateFrom);
      if (dateTo) qs.set('dateTo', dateTo);

      const rows = await adminFetch<Order[]>(`/api/admin/orders?${qs.toString()}`);
      setOrders(rows);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search, statusFilter, paymentFilter, dateFrom, dateTo]);

  const openOrder = (ord: Order) => {
    setSelectedOrder(ord);
    setInternalNotes(ord.internal_notes || '');
    setShippingCarrier(ord.shipping_carrier || '');
    setTrackingCode(ord.tracking_code || '');
    setTrackingNote(ord.tracking_note || '');
  };

  const updateOrder = async (payload: Record<string, unknown>) => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const updated = await adminFetch<Order>(`/api/admin/orders/${selectedOrder.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...payload,
          internal_notes: internalNotes,
          shipping_carrier: shippingCarrier,
          tracking_code: trackingCode,
          tracking_note: trackingNote,
        }),
      });
      setSelectedOrder(updated);
      showToast(isAr ? 'تم تحديث الطلب.' : 'Order updated.');
      await load();
      await refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleCopyOrderNumber = async (orderNumber: string) => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopiedOrderNum(orderNumber);
      showToast(t('orderNumberCopied'));
      setTimeout(() => setCopiedOrderNum((prev) => (prev === orderNumber ? null : prev)), 2000);
    } catch {
      showToast(orderNumber, 'info');
    }
  };

  const isOrderIncomplete = (ord: Order) =>
    ['new', 'pending_payment', 'payment_pending_verification', 'cancelled', 'refunded'].includes(ord.order_status) ||
    ['pending', 'pending_verification', 'rejected', 'refunded'].includes(ord.payment_status);

  const promptDeleteOrder = (ord: Order) => {
    if (!isSuperAdmin) return;
    setConfirmTestDelete(false);
    setDeleteTargetOrder(ord);
  };

  const handleConfirmDeleteOrder = async () => {
    if (!deleteTargetOrder || !isSuperAdmin) return;
    const incomplete = isOrderIncomplete(deleteTargetOrder);
    if (!incomplete && !confirmTestDelete) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/orders/${deleteTargetOrder.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ confirmTestOrder: !incomplete && confirmTestDelete }),
      });
      if (selectedOrder?.id === deleteTargetOrder.id) {
        setSelectedOrder(null);
      }
      if (reportOrder?.id === deleteTargetOrder.id) {
        setReportOrder(null);
      }
      setDeleteTargetOrder(null);
      showToast(t('orderDeletedToast'));
      await load();
      await refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formatWaCustomerLink = (ord: Order) => {
    const raw = (ord.whatsapp || ord.phone).replace(/\D/g, '');
    const intl = raw.startsWith('0') ? `2${raw}` : raw;
    return `https://wa.me/${intl}?text=${encodeURIComponent(
      `Hello ${ord.customer_name}, regarding your 13PlayX order ${ord.order_number} (${ord.total_amount.toLocaleString()} EGP): `
    )}`;
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
          {isAr ? 'إدارة الطلبات' : 'Orders Management'}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {isAr
            ? 'مراجعة التحويلات وتحديث مراحل التجهيز وطباعة الفواتير.'
            : 'Verify InstaPay transfers, update fulfillment stages, print invoices, and contact customers.'}
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:flex flex-wrap items-center gap-2.5 sm:gap-3 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="relative col-span-2 sm:flex-1 sm:min-w-[220px]">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              const trimmed = val.trim().toUpperCase();
              if (trimmed.startsWith('13PX-') && trimmed.length >= 10) {
                const exact = orders.find((o) => o.order_number.toUpperCase() === trimmed);
                if (exact) openOrder(exact);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && search.trim()) {
                const trimmed = search.trim().toUpperCase();
                const exact =
                  orders.find((o) => o.order_number.toUpperCase() === trimmed) ||
                  (orders.length === 1 ? orders[0] : undefined);
                if (exact) openOrder(exact);
              }
            }}
            placeholder={
              isAr
                ? 'ابحث أو امسح الباركود برقم الطلب أو الاسم أو الهاتف...'
                : 'Order ID (or scan barcode), customer name, or phone...'
            }
            className="w-full h-10 sm:h-9 ps-9 pe-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-auto h-10 sm:h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
        >
          <option value="all">{isAr ? 'كل الحالات' : 'All Order Statuses'}</option>
          <option value="incomplete">{t('filterIncompleteOrders')}</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {getOrderStatusLabel(st, lang)}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="w-full sm:w-auto h-10 sm:h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
        >
          <option value="all">{isAr ? 'كل طرق الدفع' : 'All Payment Methods'}</option>
          <option value="instapay">InstaPay</option>
          <option value="whatsapp">WhatsApp</option>
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="w-full sm:w-auto h-10 sm:h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="w-full sm:w-auto h-10 sm:h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
        />
      </div>

      {/* Mobile Orders Card View */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="p-8 text-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            {isAr ? 'جاري تحميل الطلبات...' : 'Loading orders...'}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            {isAr ? 'لا توجد طلبات مطابقة.' : 'No orders found matching your filters.'}
          </div>
        ) : (
          orders.map((ord) => (
            <div
              key={ord.id}
              className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-mono text-sm font-bold text-zinc-950 dark:text-white truncate">
                    {ord.order_number}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyOrderNumber(ord.order_number)}
                    aria-label={t('copyOrderNumber')}
                    className="p-1 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer shrink-0"
                  >
                    {copiedOrderNum === ord.order_number ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 shrink-0">{ord.created_at.slice(0, 10)}</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-zinc-950 dark:text-white truncate">{ord.customer_name}</p>
                  <a href={`tel:${ord.phone}`} className="tabular-nums text-zinc-500 dark:text-zinc-400 underline-offset-2 hover:underline">
                    {ord.phone}
                  </a>
                </div>
                <div className="text-end shrink-0 tabular-nums">
                  <p className="font-extrabold text-sm text-zinc-950 dark:text-white">
                    {ord.total_amount.toLocaleString()} {t('currency')}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {ord.items?.reduce((s, i) => s + i.quantity, 0) || 0} pcs · {ord.payment_method.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold">
                  {getOrderStatusLabel(ord.order_status, lang)}
                </span>
                <span className="text-zinc-500 capitalize">
                  {ord.payment_plan === 'full_100' ? (isAr ? 'كامل 100%' : '100% Full') : isAr ? 'ديبوزيت 50%' : '50% Dep'} ·{' '}
                  {ord.payment_status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => openOrder(ord)}
                  className="flex-1 h-9 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إدارة الطلب' : 'Manage'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportOrder(ord)}
                  className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                {isSuperAdmin && isOrderIncomplete(ord) && (
                  <button
                    type="button"
                    onClick={() => promptDeleteOrder(ord)}
                    aria-label={t('deleteOrderBtn')}
                    className="h-9 px-3 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Items</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Order Status</th>
                <th className="p-3.5 text-right">Total</th>
                <th className="p-3.5 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-zinc-500">
                    No orders found matching your filters.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="p-3.5 font-mono font-bold text-zinc-950 dark:text-white">
                      <div className="inline-flex items-center gap-1.5">
                        <span>{ord.order_number}</span>
                        <button
                          type="button"
                          onClick={() => void handleCopyOrderNumber(ord.order_number)}
                          title={t('copyOrderNumber')}
                          aria-label={t('copyOrderNumber')}
                          className="p-1 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          {copiedOrderNum === ord.order_number ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-zinc-900 dark:text-zinc-100">{ord.customer_name}</td>
                    <td className="p-3.5 tabular-nums text-zinc-600 dark:text-zinc-300">{ord.phone}</td>
                    <td className="p-3.5 font-mono text-zinc-500 dark:text-zinc-400">{ord.created_at.slice(0, 10)}</td>
                    <td className="p-3.5 text-zinc-600 dark:text-zinc-300 tabular-nums">
                      {ord.items?.reduce((s, i) => s + i.quantity, 0) || 0} pcs
                    </td>
                    <td className="p-3.5">
                      <span className="uppercase font-semibold text-zinc-800 dark:text-zinc-200">{ord.payment_method}</span>
                      <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                        {ord.payment_plan === 'full_100'
                          ? isAr
                            ? 'دفع كامل 100%'
                            : '100% Full'
                          : isAr
                          ? 'ديبوزيت 50%'
                          : '50% Deposit'}{' '}
                        / <span className="capitalize">{ord.payment_status.replace(/_/g, ' ')}</span>
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-zinc-800 dark:text-zinc-200">
                      {getOrderStatusLabel(ord.order_status, lang)}
                    </td>
                    <td className="p-3.5 text-right font-bold tabular-nums text-zinc-950 dark:text-white">
                      {ord.total_amount.toLocaleString()} EGP
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setReportOrder(ord)}
                          title={ord.pdf_report_url ? t('pdfArrivedBadge') : t('reportModalTitle')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          {ord.pdf_report_url && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          )}
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrder(ord)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </button>
                        {isSuperAdmin && isOrderIncomplete(ord) && (
                          <button
                            type="button"
                            onClick={() => promptDeleteOrder(ord)}
                            title={t('deleteOrderBtn')}
                            aria-label={t('deleteOrderBtn')}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details & Verification Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-3xl max-h-[94dvh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white font-mono">
                      {selectedOrder.order_number}
                    </h2>
                    <button
                      type="button"
                      onClick={() => void handleCopyOrderNumber(selectedOrder.order_number)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      {copiedOrderNum === selectedOrder.order_number ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{t('copyOrderNumber')}</span>
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">{selectedOrder.created_at}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="sm:hidden p-1.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportOrder(selectedOrder)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تقرير PDF وباركود' : 'PDF Report'}</span>
                </button>
                <a
                  href={formatWaCustomerLink(selectedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => promptDeleteOrder(selectedOrder)}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('deleteOrderBtn')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="hidden sm:block p-1.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6 text-sm">
              {/* Customer & Address */}
              <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Customer Details</p>
                  <p className="font-bold text-zinc-950 dark:text-white mt-0.5">{selectedOrder.customer_name}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 tabular-nums">Phone: {selectedOrder.phone}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 tabular-nums">WhatsApp: {selectedOrder.whatsapp}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Shipping Destination</p>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                    {selectedOrder.address}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    {selectedOrder.city}, {selectedOrder.governorate}
                  </p>
                  {selectedOrder.notes && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Note: {selectedOrder.notes}</p>
                  )}
                </div>
              </div>

              {/* InstaPay Verification Panel */}
              {selectedOrder.payment_method === 'instapay' && (
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3 no-print">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-zinc-950 dark:text-white">InstaPay Payment Verification</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                        Plan: {selectedOrder.payment_plan === 'full_100' ? '100% Full' : '50% Deposit'} (
                        {(selectedOrder.amount_due_now || selectedOrder.total_amount).toLocaleString()} EGP) / Ref:{' '}
                        {selectedOrder.transaction_ref || 'Not provided'} / Status:{' '}
                        <span className="capitalize font-semibold">{selectedOrder.payment_status.replace(/_/g, ' ')}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => updateOrder({ paymentAction: 'approve' })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Payment</span>
                      </button>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => updateOrder({ paymentAction: 'reject' })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Proof</span>
                      </button>
                    </div>
                  </div>
                  {selectedOrder.payment_proof_url && (
                    <a href={selectedOrder.payment_proof_url} target="_blank" rel="noopener noreferrer" className="block w-48">
                      <img
                        src={selectedOrder.payment_proof_url}
                        alt="InstaPay Transfer Proof"
                        className="w-48 h-48 object-cover rounded-lg border border-zinc-300 dark:border-zinc-700"
                      />
                    </a>
                  )}
                </div>
              )}

              {/* Order Line Items */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                <div className="sm:hidden divide-y divide-zinc-100 dark:divide-zinc-800">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-950 dark:text-white truncate">{item.product_name}</p>
                        <p className="text-[11px] font-mono text-zinc-400">
                          {item.quantity} × {item.unit_price.toLocaleString()} EGP {item.variant_label ? `/ ${item.variant_label}` : ''}
                        </p>
                      </div>
                      <span className="font-bold tabular-nums text-zinc-950 dark:text-white shrink-0">
                        {item.line_total.toLocaleString()} EGP
                      </span>
                    </div>
                  ))}
                </div>
                <table className="hidden sm:table w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                    <tr>
                      <th className="p-3 text-left">Item</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {selectedOrder.items?.map((item) => (
                      <tr key={item.id}>
                        <td className="p-3">
                          <p className="font-semibold text-zinc-950 dark:text-white">{item.product_name}</p>
                          <p className="text-[11px] font-mono text-zinc-400">
                            {item.product_sku} {item.variant_label ? `/ ${item.variant_label}` : ''}
                          </p>
                        </td>
                        <td className="p-3 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                          {item.unit_price.toLocaleString()} EGP
                        </td>
                        <td className="p-3 text-right tabular-nums text-zinc-700 dark:text-zinc-300">{item.quantity}</td>
                        <td className="p-3 text-right font-bold tabular-nums text-zinc-950 dark:text-white">
                          {item.line_total.toLocaleString()} EGP
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Subtotal</span>
                    <span>{selectedOrder.subtotal.toLocaleString()} EGP</span>
                  </div>
                  {selectedOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({selectedOrder.coupon_code})</span>
                      <span>-{selectedOrder.discount_amount.toLocaleString()} EGP</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Shipping</span>
                    <span>{selectedOrder.shipping_cost.toLocaleString()} EGP</span>
                  </div>
                  <div className="flex justify-between font-display font-bold text-base text-zinc-950 dark:text-white pt-1">
                    <span>Grand Total</span>
                    <span>{selectedOrder.total_amount.toLocaleString()} EGP</span>
                  </div>
                </div>
              </div>

              {/* Quick Tracking & Carrier Panel */}
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3 no-print">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    <span>{isAr ? 'مراحل تجهيز وتتبع الطلب' : 'Order Tracking & Fulfillment Stage'}</span>
                  </p>
                  <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {getOrderStatusLabel(selectedOrder.order_status, lang)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { status: 'processing', label: isAr ? 'تحت التجهيز' : 'Under Preparation' },
                      { status: 'ready_for_shipping', label: isAr ? 'تم التجهيز' : 'Prepared & Ready' },
                      { status: 'shipped', label: isAr ? 'وصل لشركة الشحن' : 'With Shipping Company' },
                      { status: 'delivered', label: isAr ? 'تم التوصيل' : 'Delivered' },
                    ] as const
                  ).map((btn) => {
                    const active = selectedOrder.order_status === btn.status;
                    return (
                      <button
                        key={btn.status}
                        type="button"
                        disabled={updating}
                        onClick={() => updateOrder({ order_status: btn.status })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-zinc-950 dark:border-white'
                            : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700 hover:border-zinc-950'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
                  <input
                    type="text"
                    value={shippingCarrier}
                    onChange={(e) => setShippingCarrier(e.target.value)}
                    placeholder={isAr ? 'شركة الشحن (مثال: بوسطة)' : 'Shipping carrier (e.g. Bosta)'}
                    className="h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
                  />
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder={isAr ? 'رقم التتبع / البوليصة' : 'Tracking / Waybill code'}
                    className="h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono text-zinc-950 dark:text-white"
                  />
                  <input
                    type="text"
                    value={trackingNote}
                    onChange={(e) => setTrackingNote(e.target.value)}
                    placeholder={isAr ? 'ملاحظة للعميل في التتبع' : 'Customer tracking note'}
                    className="h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              {/* Status & Notes Controls */}
              <div className="grid sm:grid-cols-2 gap-4 no-print">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {isAr ? 'حالة الطلب الكاملة' : 'Order Status'}
                  </label>
                  <select
                    value={selectedOrder.order_status}
                    onChange={(e) => updateOrder({ order_status: e.target.value })}
                    disabled={updating}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getOrderStatusLabel(st, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {isAr ? 'ملاحظات داخلية للإدارة' : 'Internal Staff Notes'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      placeholder={isAr ? 'ملاحظة داخلية لفريق العمل...' : 'Internal staff note...'}
                      className="flex-1 h-10 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs text-zinc-950 dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => updateOrder({})}
                      className="px-3.5 h-10 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                    >
                      {isAr ? 'حفظ' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <OrderReportModal
        order={reportOrder}
        open={Boolean(reportOrder)}
        onClose={() => setReportOrder(null)}
      />

      {/* Super-Admin-Only Delete Incomplete / Test Order Modal */}
      {isSuperAdmin && deleteTargetOrder && (
        <div
          className="fixed inset-0 z-[140] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTargetOrder(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                    {t('deleteOrderConfirmTitle')}
                  </h3>
                  <p className="text-xs font-mono text-zinc-500 mt-0.5">{deleteTargetOrder.order_number}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTargetOrder(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {isOrderIncomplete(deleteTargetOrder) ? t('deleteIncompleteDesc') : t('deleteCompletedTestDesc')}
            </p>

            {!isOrderIncomplete(deleteTargetOrder) && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmTestDelete}
                  onChange={(e) => setConfirmTestDelete(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400"
                />
                <span className="font-medium">{t('confirmIsTestOrderLabel')}</span>
              </label>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTargetOrder(null)}
                className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {t('customNoticeBack')}
              </button>
              <button
                type="button"
                disabled={deleting || (!isOrderIncomplete(deleteTargetOrder) && !confirmTestDelete)}
                onClick={() => void handleConfirmDeleteOrder()}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-45 cursor-pointer"
              >
                {deleting ? '...' : t('confirmDeleteAction')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
