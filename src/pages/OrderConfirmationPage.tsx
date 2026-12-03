import React from 'react';
import { CheckCircle2, Clock, MessageCircle, Mic, Package } from 'lucide-react';
import type { Order } from '../types';
import { useStore } from '../context/StoreContext';
import { getGovernorateLabel, getOrderStatusLabel } from '../i18n';

export function OrderConfirmationPage({
  order,
  whatsappUrl,
  orderNumber,
}: {
  order: Order | null;
  whatsappUrl?: string;
  orderNumber: string;
}) {
  const { navigate, settings, lang, t, openWhatsappNotice } = useStore();
  const whatsappClean = (settings?.payment.whatsappNumber || '201554941515').replace(/\D/g, '');

  const followUpText =
    lang === 'ar'
      ? `مرحبًا 13PlayX، أود متابعة الطلب رقم ${orderNumber}`
      : `Hello 13PlayX, I would like to follow up on Order ${orderNumber}.`;

  const fallbackWaUrl = whatsappUrl || `https://wa.me/${whatsappClean}?text=${encodeURIComponent(followUpText)}`;
  const isFullPayment = order?.payment_plan === 'full_100';
  const dueNow = order
    ? typeof order.amount_due_now === 'number' && order.amount_due_now > 0
      ? order.amount_due_now
      : isFullPayment
      ? order.total_amount
      : Math.round(order.total_amount * 0.5)
    : 0;
  const remainingAmount = order ? Math.max(0, order.total_amount - dueNow) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="p-8 rounded-2xl border border-zinc-200 bg-white space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
            {order?.payment_method === 'instapay' ? <Clock className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          </div>
          <div>
            <p className="text-xs font-mono text-zinc-500">
              {t('orderRefPrefix')} {order?.order_number || orderNumber}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">
              {order?.payment_method === 'instapay' ? t('orderPendingTitle') : t('orderRecordedTitle')}
            </h1>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
              {order?.payment_method === 'instapay' ? t('orderPendingDesc') : t('orderRecordedDesc')}
            </p>
          </div>
        </div>

        {order && (
          <>
            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-sm">
              <div>
                <p className="text-xs text-zinc-500">{t('customerLabel')}</p>
                <p className="font-semibold text-zinc-950">{order.customer_name}</p>
                <p className="text-zinc-600 tabular-nums">{order.phone}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">{t('deliveryAddressLabel')}</p>
                <p className="font-medium text-zinc-900">
                  {order.address}, {order.city}, {getGovernorateLabel(order.governorate, lang)}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">{t('paymentMethodLabel')}</p>
                <p className="font-semibold text-zinc-950 uppercase">{order.payment_method}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">{t('orderStatusLabel')}</p>
                <p className="font-semibold text-zinc-950">{getOrderStatusLabel(order.order_status, lang)}</p>
              </div>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-zinc-50 border-b border-zinc-200 text-xs font-semibold text-zinc-700">
                  {t('itemsOrderedTitle')}
                </div>
                <div className="divide-y divide-zinc-100">
                  {order.items.map((item) => (
                    <div key={item.id} className="px-4 py-3 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-semibold text-zinc-950">{item.product_name}</p>
                        <p className="text-xs text-zinc-500 tabular-nums">
                          {item.product_sku} / {t('qtyShort')} {item.quantity}{' '}
                          {item.variant_label ? `/ ${item.variant_label}` : ''}
                        </p>
                      </div>
                      <span className="font-bold text-zinc-950 tabular-nums">
                        {item.line_total.toLocaleString()} {t('currency')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 space-y-1 text-sm tabular-nums">
                  <div className="flex justify-between text-zinc-600">
                    <span>{t('shippingLabel')}</span>
                    <span>
                      {order.shipping_cost === 0
                        ? t('freeLabel')
                        : `${order.shipping_cost.toLocaleString()} ${t('currency')}`}
                    </span>
                  </div>
                  {order.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>
                        {t('couponDiscount')} ({order.coupon_code})
                      </span>
                      <span>
                        -{order.discount_amount.toLocaleString()} {t('currency')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-display font-bold text-base text-zinc-950 pt-1">
                    <span>{t('totalShortLabel')}</span>
                    <span>
                      {order.total_amount.toLocaleString()} {t('currency')}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div className="p-4 rounded-xl bg-zinc-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-950 shrink-0"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-white">{t('checkoutDepositTitle')}</p>
                  <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">{t('checkoutDepositSub')}</p>
                </div>
              </div>
              <div className="text-start sm:text-end shrink-0 tabular-nums">
                <p className="text-[11px] text-zinc-400">
                  {isFullPayment ? t('paymentPlanFullTitle') : t('customNoticeDepositLabel')}
                </p>
                <p className="font-display text-lg font-extrabold" style={{ color: 'var(--brand-accent)' }}>
                  {dueNow.toLocaleString()} {t('currency')}
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {t('customNoticeRemainingLabel')}:{' '}
                  {remainingAmount === 0
                    ? t('remainingOnDeliveryZero')
                    : `${remainingAmount.toLocaleString()} ${t('currency')}`}
                </p>
              </div>
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {whatsappUrl ? (
            <a
              href={fallbackWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-display font-bold text-sm text-zinc-950"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('whatsappReadyToSendBtn')}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => openWhatsappNotice({ url: fallbackWaUrl, totalAmount: order?.total_amount })}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-display font-bold text-sm text-zinc-950 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('followUpWhatsapp')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const targetOrder = order?.order_number || orderNumber;
              const qs = order?.phone
                ? `?order=${encodeURIComponent(targetOrder)}&phone=${encodeURIComponent(order.phone)}`
                : '';
              navigate(`/track-order${qs}`);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-zinc-300 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>{t('trackThisOrderBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-3 rounded-lg text-sm font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
          >
            {t('continueShopping')}
          </button>
        </div>
      </div>
    </div>
  );
}
