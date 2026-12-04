import React, { useEffect, useState } from 'react';
import {
  Box,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  MessageCircle,
  Package,
  PackageCheck,
  PackageSearch,
  Truck,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getGovernorateLabel, getLocalizedCmsPage, getOrderStatusLabel, getPaymentStatusLabel } from '../i18n';
import { getPolicyFaqItems } from '../utils/seo';
import type { CmsPage, Order, OrderStatus } from '../types';

function getTrackerStep(status: OrderStatus): number {
  switch (status) {
    case 'new':
    case 'pending_payment':
    case 'payment_pending_verification':
    case 'paid':
      return 0;
    case 'processing':
      return 1;
    case 'ready_for_shipping':
      return 2;
    case 'shipped':
      return 3;
    case 'delivered':
      return 4;
    default:
      return -1;
  }
}

export function TrackOrderPage() {
  const { lang, t, settings, route, showToast, openWhatsappNotice } = useStore();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchOrder = async (ordNum: string, ph: string) => {
    if (!ordNum.trim() || !ph.trim()) return;
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await apiFetch(
        `/api/store/orders/track/${encodeURIComponent(ordNum.trim())}?phone=${encodeURIComponent(ph.trim())}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found.');
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const qOrder = qs.get('order') || '';
    const qPhone = qs.get('phone') || '';
    if (qOrder) setOrderNumber(qOrder);
    if (qPhone) setPhone(qPhone);
    if (qOrder && qPhone) {
      fetchOrder(qOrder, qPhone);
    }
  }, [route]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchOrder(orderNumber, phone);
  };

  const handleCopyTrackingCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      showToast(t('trackCodeCopied'));
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      showToast(code, 'info');
    }
  };

  const whatsappClean = (settings?.payment.whatsappNumber || '201554941515').replace(/\D/g, '');
  const stepIndex = order ? getTrackerStep(order.order_status) : -1;
  const isCancelled = order && ['cancelled', 'refunded'].includes(order.order_status);

  const steps = [
    { idx: 0, label: t('trackStepConfirmed'), icon: ClipboardCheck },
    { idx: 1, label: t('trackStepProcessing'), icon: Box },
    { idx: 2, label: t('trackStepPrepared'), icon: PackageCheck },
    { idx: 3, label: t('trackStepShipped'), icon: Truck },
    { idx: 4, label: t('trackStepDelivered'), icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16 space-y-6">
      {/* Lookup Card */}
      <div className="p-4 sm:p-8 rounded-2xl border border-zinc-200 bg-white space-y-5 sm:space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
            <PackageSearch className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-zinc-950">{t('trackTitle')}</h1>
            <p className="text-xs text-zinc-500 mt-0.5">{t('trackSub')}</p>
          </div>
        </div>

        <form onSubmit={handleLookup} className="grid sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder={t('orderIdPlaceholder')}
            className="sm:col-span-5 h-11 px-3.5 rounded-lg border border-zinc-300 text-sm font-mono focus:outline-none focus:border-zinc-950"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t('phonePlaceholder')}
            className="sm:col-span-4 h-11 px-3.5 rounded-lg border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-zinc-950"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 h-11 rounded-lg bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? t('checkingStatus') : t('checkStatusBtn')}
          </button>
        </form>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
      </div>

      {/* Live Tracking Result */}
      {order && (
        <div className="p-4 sm:p-8 rounded-2xl border border-zinc-200 bg-white space-y-6 sm:space-y-7">
          {/* Status Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-zinc-200">
            <div>
              <p className="text-xs font-mono text-zinc-500">
                {order.order_number} / {t('trackOrderDateLabel')}: {order.created_at.slice(0, 10)}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-zinc-950 mt-1">
                {getOrderStatusLabel(order.order_status, lang)}
              </h2>
            </div>

            <div className="text-end tabular-nums">
              <p className="text-xs text-zinc-500">{t('totalShortLabel')}</p>
              <p className="font-display text-xl font-extrabold text-zinc-950">
                {order.total_amount.toLocaleString()} {t('currency')}
              </p>
            </div>
          </div>

          {/* Visual Stepper or Cancelled Notice */}
          {isCancelled ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800">
              <XCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-semibold">{getOrderStatusLabel(order.order_status, lang)}</span>
            </div>
          ) : (
            <div className="py-2">
              <div className="grid grid-cols-5 gap-1 sm:gap-2 relative">
                {steps.map((step) => {
                  const Icon = step.icon;
                  const reached = stepIndex >= step.idx;
                  const isCurrent = stepIndex === step.idx;
                  return (
                    <div key={step.idx} className="flex flex-col items-center text-center gap-2">
                      <div
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 transition-all ${
                          isCurrent
                            ? 'border-zinc-950 text-zinc-950 shadow-sm scale-105'
                            : reached
                            ? 'bg-zinc-950 border-zinc-950 text-white'
                            : 'bg-zinc-50 border-zinc-300 text-zinc-400'
                        }`}
                        style={isCurrent ? { backgroundColor: 'var(--brand-accent)' } : undefined}
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs font-semibold leading-tight ${
                          reached ? 'text-zinc-950' : 'text-zinc-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Carrier & Tracking Code Banner */}
          {(order.shipping_carrier || order.tracking_code || order.tracking_note) && (
            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="grid sm:grid-cols-2 gap-4">
                {order.shipping_carrier && (
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500">{t('trackCarrierLabel')}</p>
                    <p className="text-sm font-bold text-zinc-950 mt-0.5 flex items-center gap-1.5">
                      <Truck className="w-4 h-4" />
                      <span>{order.shipping_carrier}</span>
                    </p>
                  </div>
                )}

                {order.tracking_code && (
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500">{t('trackWaybillLabel')}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-sm font-mono font-bold text-zinc-950">{order.tracking_code}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyTrackingCode(order.tracking_code)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-zinc-300 bg-white text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{t('trackCopyCode')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {order.tracking_note && (
                <div className="pt-2 border-t border-zinc-200">
                  <p className="text-[11px] font-medium text-zinc-500">{t('trackUpdateNoteLabel')}</p>
                  <p className="text-sm text-zinc-900 mt-0.5">{order.tracking_note}</p>
                </div>
              )}
            </div>
          )}

          {/* Timeline History + Address/Payment */}
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Timeline */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold text-zinc-950">{t('trackTimelineTitle')}</h3>
              <div className="space-y-3 border-s-2 border-zinc-200 ps-4">
                {order.tracking_events && order.tracking_events.length > 0 ? (
                  order.tracking_events.map((ev, idx) => (
                    <div key={ev.id} className="relative">
                      <span
                        className={`w-2.5 h-2.5 rounded-full absolute -start-[21px] top-1.5 border-2 border-white ${
                          idx === 0 ? '' : 'bg-zinc-400'
                        }`}
                        style={idx === 0 ? { backgroundColor: 'var(--brand-accent)' } : undefined}
                      />
                      <p className="text-xs font-bold text-zinc-950">{getOrderStatusLabel(ev.status, lang)}</p>
                      {ev.note && <p className="text-xs text-zinc-600 mt-0.5">{ev.note}</p>}
                      <p className="text-[11px] font-mono text-zinc-400 mt-0.5">{ev.created_at.slice(0, 16)}</p>
                    </div>
                  ))
                ) : (
                  <div className="relative">
                    <span
                      className="w-2.5 h-2.5 rounded-full absolute -start-[21px] top-1.5"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                    <p className="text-xs font-bold text-zinc-950">{getOrderStatusLabel(order.order_status, lang)}</p>
                    <p className="text-[11px] font-mono text-zinc-400 mt-0.5">{order.updated_at.slice(0, 16)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Destination, Customer Contact & Payment */}
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5">
                <div>
                  <p className="text-zinc-500">{t('deliveryAddressLabel')}</p>
                  <p className="font-bold text-zinc-950 mt-0.5">{order.customer_name}</p>
                  <p className="text-zinc-700 mt-0.5">
                    {order.address}, {order.city}, {getGovernorateLabel(order.governorate, lang)}
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-200 grid grid-cols-2 gap-2 tabular-nums">
                  <div>
                    <span className="text-zinc-500 block">{t('phonePlaceholder')}</span>
                    <a href={`tel:${order.phone}`} className="font-mono font-semibold text-zinc-950 hover:underline">
                      {order.phone}
                    </a>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">WhatsApp</span>
                    <span className="font-mono font-semibold text-zinc-950">{order.whatsapp || order.phone}</span>
                  </div>
                </div>

                {order.notes && (
                  <div className="pt-2 border-t border-zinc-200">
                    <span className="text-zinc-500 block">{t('notesLabel')}</span>
                    <p className="text-amber-800 font-medium mt-0.5">{order.notes}</p>
                  </div>
                )}

                <div className="pt-2 border-t border-zinc-200 flex items-center justify-between">
                  <span className="text-zinc-500">{t('paymentMethodLabel')}</span>
                  <span className="font-semibold text-zinc-950 uppercase">
                    {order.payment_method} ({getPaymentStatusLabel(order.payment_status, lang)})
                  </span>
                </div>

                {order.transaction_ref && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">{t('transactionRefLabel')}</span>
                    <span className="font-mono font-semibold text-zinc-950">{order.transaction_ref}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  openWhatsappNotice({
                    url: `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                      lang === 'ar'
                        ? `مرحبًا 13PlayX، أستفسر عن تتبع الطلب رقم ${order.order_number}`
                        : `Hello 13PlayX, I have a question regarding tracking for order ${order.order_number}.`
                    )}`,
                    totalAmount: order.total_amount,
                  })
                }
                className="w-full h-10 px-4 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('trackNeedHelp')}</span>
              </button>
            </div>
          </div>

          {/* Items Ordered */}
          {order.items && order.items.length > 0 && (
            <div className="border border-zinc-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>{t('itemsOrderedTitle')}</span>
              </div>
              <div className="divide-y divide-zinc-100">
                {order.items.map((item) => (
                  <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#edf0f4] p-0.5 overflow-hidden shrink-0">
                        <ResilientImage src={item.product_image} alt={item.product_name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-950 truncate">{item.product_name}</p>
                        <p className="text-[11px] text-zinc-500 tabular-nums">
                          {item.product_sku} / {item.unit_price.toLocaleString()} {t('currency')} × {item.quantity}
                          {item.variant_label ? ` / ${item.variant_label}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-zinc-950 tabular-nums shrink-0">
                      {item.line_total.toLocaleString()} {t('currency')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Complete Financial Breakdown & Deposit Summary */}
          {(() => {
            const isFull = order.payment_plan === 'full_100';
            const dueNow =
              typeof order.amount_due_now === 'number' && order.amount_due_now > 0
                ? order.amount_due_now
                : isFull
                ? order.total_amount
                : Math.round(order.total_amount * 0.5);
            const remaining = Math.max(0, order.total_amount - dueNow);

            return (
              <div className="grid sm:grid-cols-2 gap-4 text-xs tabular-nums">
                <div className="p-4 rounded-xl bg-zinc-950 text-white space-y-2.5 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-bold" style={{ color: 'var(--brand-accent)' }}>
                      {isFull ? t('paymentPlanFullTitle') : t('paymentPlanDepositTitle')}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800">
                    <div>
                      <span className="text-[11px] text-zinc-400 block">
                        {isFull ? t('paymentPlanFullTitle') : t('customNoticeDepositLabel')}
                      </span>
                      <span className="text-base font-extrabold" style={{ color: 'var(--brand-accent)' }}>
                        {dueNow.toLocaleString()} {t('currency')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">{t('customNoticeRemainingLabel')}</span>
                      <span className="text-base font-extrabold text-white">
                        {remaining === 0 ? t('remainingOnDeliveryZero') : `${remaining.toLocaleString()} ${t('currency')}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
                  <div className="flex justify-between text-zinc-600">
                    <span>{t('productsSubtotal')}</span>
                    <span className="font-semibold text-zinc-950">
                      {order.subtotal.toLocaleString()} {t('currency')}
                    </span>
                  </div>
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>
                        {t('couponDiscount')} {order.coupon_code ? `(${order.coupon_code})` : ''}
                      </span>
                      <span>
                        -{order.discount_amount.toLocaleString()} {t('currency')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-600">
                    <span>{t('shippingLabel')}</span>
                    <span className="font-semibold text-zinc-950">
                      {order.shipping_cost === 0 ? t('freeLabel') : `${order.shipping_cost.toLocaleString()} ${t('currency')}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-extrabold text-zinc-950">
                    <span>{t('totalAmountLabel')}</span>
                    <span>
                      {order.total_amount.toLocaleString()} {t('currency')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { products, wishlist, navigate, t } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="pb-5 sm:pb-6 border-b border-zinc-200 mb-6 sm:mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950">{t('wishlistTitle')}</h1>
        <p className="text-sm text-zinc-500 mt-1 tabular-nums">
          {saved.length} {t('savedItemsCount')}
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="py-14 sm:py-16 px-4 text-center rounded-2xl border border-zinc-200 bg-zinc-50">
          <h2 className="font-display text-xl font-bold text-zinc-950">{t('wishlistEmptyTitle')}</h2>
          <p className="text-sm text-zinc-500 mt-1">{t('wishlistEmptySub')}</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-5 px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
          >
            {t('browseCatalogBtn')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

const cmsPageCache = new Map<string, CmsPage>();

export function CmsPageView({ slug }: { slug: string }) {
  const [page, setPage] = useState<CmsPage | null>(() => cmsPageCache.get(slug) || null);
  const [loading, setLoading] = useState(!cmsPageCache.has(slug));
  const { navigate, lang, t } = useStore();

  useEffect(() => {
    const cached = cmsPageCache.get(slug);
    if (cached) {
      setPage(cached);
      setLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/store/pages/${encodeURIComponent(slug)}`);
        if (res.ok && active) {
          const data: CmsPage = await res.json();
          cmsPageCache.set(slug, data);
          setPage(data);
        } else if (active) {
          setPage(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-4">
        <div className="h-8 w-1/2 bg-zinc-200 rounded" />
        <div className="h-4 w-3/4 bg-zinc-100 rounded" />
        <div className="h-48 w-full bg-zinc-100 rounded-xl mt-6" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-zinc-950">{t('pageNotFound')}</h1>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-5 px-5 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
        >
          {t('backHome')}
        </button>
      </div>
    );
  }

  const localizedPage = getLocalizedCmsPage(page, lang);
  const faqItems = getPolicyFaqItems(page.slug, lang);

  const renderMarkdownBlocks = (markdown: string) => {
    const paragraphs = markdown
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    return paragraphs.map((block, idx) => {
      if (block.startsWith('### ')) {
        return (
          <h3 key={idx} className="font-display text-lg font-bold text-zinc-950 pt-2">
            {block.slice(4).trim()}
          </h3>
        );
      }
      if (block.startsWith('## ') || block.startsWith('# ')) {
        const text = block.startsWith('## ') ? block.slice(3).trim() : block.slice(2).trim();
        return (
          <h2 key={idx} className="font-display text-xl sm:text-2xl font-bold text-zinc-950 pt-3">
            {text}
          </h2>
        );
      }
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0 && lines.every((l) => l.startsWith('- ') || l.startsWith('* '))) {
        return (
          <ul key={idx} className="list-disc ps-5 space-y-2 text-zinc-700">
            {lines.map((l, liIdx) => (
              <li key={liIdx}>{l.slice(2).trim()}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={idx} className="text-base text-zinc-700 leading-relaxed whitespace-pre-line">
          {block}
        </p>
      );
    });
  };

  const spaLink = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16 space-y-6 sm:space-y-8">
      <header className="space-y-3 border-b border-zinc-200 pb-5 sm:pb-6">
        <nav aria-label="Breadcrumb" className="text-xs text-zinc-500 flex items-center gap-2">
          <a href="/" onClick={spaLink('/')} className="hover:text-zinc-950">
            {t('navHome')}
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-900 font-semibold">{localizedPage.title}</span>
        </nav>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
          {localizedPage.title}
        </h1>
        {localizedPage.subtitle && <p className="text-sm sm:text-base text-zinc-600">{localizedPage.subtitle}</p>}
      </header>

      {page.hero_image_url && (
        <div className="aspect-[16/9] max-h-[380px] w-full rounded-2xl overflow-hidden border border-zinc-200 bg-[#edf0f4] p-4 sm:p-6 flex items-center justify-center">
          <ResilientImage
            src={page.hero_image_url}
            alt={`${localizedPage.title} — 13PlayX`}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-contain"
          />
        </div>
      )}

      <section className="space-y-4 sm:space-y-5">{renderMarkdownBlocks(localizedPage.body_markdown)}</section>

      {faqItems.length > 0 && (
        <section className="pt-6 sm:pt-8 border-t border-zinc-200 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-950">
            {lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          </h2>
          <div className="space-y-3">
            {faqItems.map((faq, idx) => (
              <div key={idx} className="p-4 sm:p-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <h3 className="font-display text-base font-bold text-zinc-950">{faq.question}</h3>
                <p className="text-sm text-zinc-700 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
