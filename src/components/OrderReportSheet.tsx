import React, { useEffect, useMemo, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import {
  getGovernorateLabel,
  getOrderStatusLabel,
  getPaymentStatusLabel,
  TRANSLATIONS,
  type Lang,
  type TranslationKey,
} from '../i18n';
import { buildOrderQrPayload, buildOrderTrackUrl } from '../utils/orderReportPdf';
import type { Order, StoreSettings } from '../types';

export function OrderReportSheet({
  order,
  settings,
  lang,
  sheetRef,
  onAssetsReady,
}: {
  order: Order;
  settings: StoreSettings | null;
  lang: Lang;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  onAssetsReady?: () => void;
}) {
  const barcodeRef = useRef<SVGSVGElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const isAr = lang === 'ar';
  const t = (key: TranslationKey) => TRANSLATIONS[lang][key] || TRANSLATIONS.en[key];
  const currency = t('currency');

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://13playx.com';
  const qrPayload = useMemo(() => buildOrderQrPayload(order, lang, origin), [order, lang, origin]);

  useEffect(() => {
    if (barcodeRef.current) {
      try {
        JsBarcode(barcodeRef.current, order.order_number, {
          format: 'CODE128',
          displayValue: true,
          fontSize: 16,
          fontOptions: 'bold',
          font: 'JetBrains Mono, monospace',
          width: 2.7,
          height: 84,
          margin: 8,
          background: '#ffffff',
          lineColor: '#09090b',
        });
      } catch {
        // fallback if barcode value contains unsupported characters
      }
    }

    let active = true;
    QRCode.toDataURL(qrPayload, {
      width: 520,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#09090b', light: '#ffffff' },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          onAssetsReady?.();
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl('');
          onAssetsReady?.();
        }
      });

    return () => {
      active = false;
    };
  }, [order.order_number, qrPayload, onAssetsReady]);

  const isFullPayment = order.payment_plan === 'full_100';
  const dueNow =
    typeof order.amount_due_now === 'number' && order.amount_due_now > 0
      ? order.amount_due_now
      : isFullPayment
      ? order.total_amount
      : Math.round(order.total_amount * 0.5);
  const remainingAmount = Math.max(0, order.total_amount - dueNow);
  const govLabel = getGovernorateLabel(order.governorate, lang);
  const statusLabel = getOrderStatusLabel(order.order_status, lang);
  const paymentLabel = getPaymentStatusLabel(order.payment_status, lang);
  const trackUrl = buildOrderTrackUrl(order, origin);

  const storeName = settings?.general.storeName || '13PlayX';
  const storePhone = settings?.general.phone || '01554941515';
  const storeEmail = settings?.general.email || 'support@13playx.com';
  const storeLogo = settings?.general.logoUrl || '/assets/aistudio/image_f3d125c1.png';

  return (
    <div
      id="printable-order-report"
      ref={sheetRef}
      dir={isAr ? 'rtl' : 'ltr'}
      style={{
        width: '794px',
        backgroundColor: '#ffffff',
        color: '#09090b',
        border: '1px solid #e4e4e7',
        borderRadius: '12px',
        overflow: 'hidden',
        fontFamily: isAr ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif',
      }}
    >
      {/* Top Accent Stripe */}
      <div style={{ height: '6px', backgroundColor: '#a8f000', width: '100%' }} />

      {/* Brand & Order Header */}
      <div
        style={{
          backgroundColor: '#09090b',
          color: '#ffffff',
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src={storeLogo}
            alt={storeName}
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '10px',
              objectFit: 'cover',
              backgroundColor: '#18181b',
              border: '1px solid #27272a',
            }}
          />
          <div>
            <div style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
              {storeName}
            </div>
            <div style={{ fontSize: '12px', color: '#a1a1aa', marginTop: '2px' }}>
              {storePhone} / {storeEmail}
            </div>
          </div>
        </div>

        <div style={{ textAlign: isAr ? 'left' : 'right' }}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#a8f000',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            {t('reportOfficialLabel')}
          </div>
          <div
            style={{
              fontSize: '20px',
              fontWeight: 800,
              fontFamily: 'JetBrains Mono, monospace',
              color: '#ffffff',
              marginTop: '3px',
            }}
          >
            {order.order_number}
          </div>
          <div style={{ fontSize: '12px', color: '#d4d4d8', marginTop: '3px' }}>
            {order.created_at.slice(0, 16)} / <strong style={{ color: '#ffffff' }}>{statusLabel}</strong>
          </div>
        </div>
      </div>

      {/* Large Scannable Barcode & Complete-Order QR Code Section */}
      <div
        style={{
          padding: '20px 28px',
          backgroundColor: '#fafafa',
          borderBottom: '1px solid #e4e4e7',
          display: 'grid',
          gridTemplateColumns: '1.25fr 0.75fr',
          alignItems: 'stretch',
          gap: '18px',
        }}
      >
        <div
          style={{
            padding: '14px 16px',
            backgroundColor: '#ffffff',
            border: '2px solid #18181b',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#09090b' }}>{t('reportBarcodeHint')}</span>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 700,
                color: '#52525b',
              }}
            >
              CODE-128
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px 4px',
              backgroundColor: '#ffffff',
              overflow: 'hidden',
            }}
          >
            <svg ref={barcodeRef} style={{ width: '100%', maxWidth: '410px', height: 'auto', display: 'block' }} />
          </div>
          <div style={{ fontSize: '11px', color: '#52525b', marginTop: '6px', lineHeight: 1.5 }}>
            {t('reportQrHint')}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '14px',
            backgroundColor: '#ffffff',
            border: '2px solid #18181b',
            borderRadius: '12px',
            textAlign: 'center',
          }}
        >
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt={`QR ${order.order_number}`}
              style={{ width: '164px', height: '164px', display: 'block', imageRendering: 'pixelated' }}
            />
          )}
          <div style={{ fontSize: '11px', color: '#3f3f46', lineHeight: 1.4 }}>
            <div style={{ fontWeight: 800, color: '#09090b', fontSize: '12px' }}>
              {isAr ? 'امسح لعرض الطلب بالكامل' : 'Scan for Complete Order'}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#52525b', marginTop: '2px' }}>
              {order.order_number} / {order.total_amount.toLocaleString()} {currency}
            </div>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid #e4e4e7',
              backgroundColor: '#ffffff',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#09090b',
                paddingBottom: '8px',
                marginBottom: '10px',
                borderBottom: '1px solid #f4f4f5',
              }}
            >
              {t('reportCustomerSection')}
            </div>
            <div style={{ fontSize: '12px', lineHeight: 1.8, color: '#27272a' }}>
              <div>
                <span style={{ color: '#71717a' }}>{t('customerLabel')}: </span>
                <strong style={{ color: '#09090b' }}>{order.customer_name}</strong>
              </div>
              <div>
                <span style={{ color: '#71717a' }}>{t('phonePlaceholder')}: </span>
                <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{order.phone}</strong>
              </div>
              <div>
                <span style={{ color: '#71717a' }}>WhatsApp: </span>
                <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {order.whatsapp || order.phone}
                </strong>
              </div>
              <div>
                <span style={{ color: '#71717a' }}>{t('deliveryAddressLabel')}: </span>
                <span>
                  {order.address}, {order.city}, {govLabel}
                </span>
              </div>
              {order.notes && (
                <div style={{ marginTop: '4px', color: '#92400e', fontWeight: 600 }}>
                  {t('notesLabel')}: {order.notes}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid #e4e4e7',
              backgroundColor: '#ffffff',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#09090b',
                paddingBottom: '8px',
                marginBottom: '10px',
                borderBottom: '1px solid #f4f4f5',
              }}
            >
              {t('reportOrderSection')}
            </div>
            <div style={{ fontSize: '12px', lineHeight: 1.8, color: '#27272a' }}>
              <div>
                <span style={{ color: '#71717a' }}>{t('orderStatusLabel')}: </span>
                <strong style={{ color: '#09090b' }}>{statusLabel}</strong>
              </div>
              <div>
                <span style={{ color: '#71717a' }}>{t('paymentMethodLabel')}: </span>
                <strong style={{ textTransform: 'uppercase' }}>{order.payment_method}</strong> ({paymentLabel})
              </div>
              {order.transaction_ref && (
                <div>
                  <span style={{ color: '#71717a' }}>{t('transactionRefLabel')}: </span>
                  <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{order.transaction_ref}</strong>
                </div>
              )}
              <div>
                <span style={{ color: '#71717a' }}>{t('trackCarrierLabel')}: </span>
                <strong>{order.shipping_carrier || (isAr ? 'يُحدد عند التسليم' : 'Assigned at dispatch')}</strong>
              </div>
              {order.tracking_code && (
                <div>
                  <span style={{ color: '#71717a' }}>{t('trackWaybillLabel')}: </span>
                  <strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{order.tracking_code}</strong>
                </div>
              )}
              {order.tracking_note && (
                <div>
                  <span style={{ color: '#71717a' }}>{t('trackUpdateNoteLabel')}: </span>
                  <span>{order.tracking_note}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <div style={{ border: '1px solid #e4e4e7', borderRadius: '10px', overflow: 'hidden' }}>
          <div
            style={{
              padding: '10px 16px',
              backgroundColor: '#f4f4f5',
              borderBottom: '1px solid #e4e4e7',
              fontSize: '12px',
              fontWeight: 800,
              color: '#09090b',
            }}
          >
            {t('reportItemsSection')}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ backgroundColor: '#fafafa', borderBottom: '1px solid #e4e4e7', color: '#52525b' }}>
                <th style={{ padding: '10px 14px', textAlign: isAr ? 'right' : 'left', fontWeight: 700 }}>
                  {t('reportItemCol')}
                </th>
                <th style={{ padding: '10px 14px', textAlign: isAr ? 'left' : 'right', fontWeight: 700 }}>
                  {t('reportPriceCol')}
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700 }}>
                  {t('reportQtyCol')}
                </th>
                <th style={{ padding: '10px 14px', textAlign: isAr ? 'left' : 'right', fontWeight: 700 }}>
                  {t('reportTotalCol')}
                </th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, idx) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: idx < (order.items?.length || 0) - 1 ? '1px solid #f4f4f5' : 'none',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontWeight: 700, color: '#09090b' }}>{item.product_name}</div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#71717a',
                        fontFamily: 'JetBrains Mono, monospace',
                        marginTop: '2px',
                      }}
                    >
                      {item.product_sku}
                      {item.variant_label ? ` / ${item.variant_label}` : ''}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: '11px 14px',
                      textAlign: isAr ? 'left' : 'right',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.unit_price.toLocaleString()} {currency}
                  </td>
                  <td
                    style={{
                      padding: '11px 14px',
                      textAlign: 'center',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.quantity}
                  </td>
                  <td
                    style={{
                      padding: '11px 14px',
                      textAlign: isAr ? 'left' : 'right',
                      fontWeight: 800,
                      color: '#09090b',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.line_total.toLocaleString()} {currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & 50% Custom Voice Deposit Box */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '16px', alignItems: 'stretch' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              backgroundColor: '#09090b',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#a8f000' }}>
                {t('checkoutDepositTitle')}
              </div>
              <div style={{ fontSize: '11px', color: '#d4d4d8', marginTop: '4px', lineHeight: 1.6 }}>
                {t('checkoutDepositSub')}
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                paddingTop: '10px',
                borderTop: '1px solid #27272a',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <div>
                <div style={{ fontSize: '10px', color: '#a1a1aa' }}>
                  {isFullPayment ? t('paymentPlanFullTitle') : t('customNoticeDepositLabel')}
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#a8f000', marginTop: '2px' }}>
                  {dueNow.toLocaleString()} {currency}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#a1a1aa' }}>{t('customNoticeRemainingLabel')}</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  {remainingAmount === 0
                    ? t('remainingOnDeliveryZero')
                    : `${remainingAmount.toLocaleString()} ${currency}`}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid #e4e4e7',
              backgroundColor: '#fafafa',
              fontSize: '12px',
              fontVariantNumeric: 'tabular-nums',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#52525b' }}>
              <span>{t('productsSubtotal')}</span>
              <strong>
                {order.subtotal.toLocaleString()} {currency}
              </strong>
            </div>
            {order.discount_amount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: 700 }}>
                <span>
                  {t('couponDiscount')} ({order.coupon_code})
                </span>
                <span>
                  -{order.discount_amount.toLocaleString()} {currency}
                </span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#52525b' }}>
              <span>{t('shippingLabel')}</span>
              <strong>
                {order.shipping_cost === 0 ? t('freeLabel') : `${order.shipping_cost.toLocaleString()} ${currency}`}
              </strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingTop: '10px',
                marginTop: '4px',
                borderTop: '1px solid #d4d4d8',
                fontSize: '16px',
                fontWeight: 800,
                color: '#09090b',
              }}
            >
              <span>{t('totalAmountLabel')}</span>
              <span>
                {order.total_amount.toLocaleString()} {currency}
              </span>
            </div>
          </div>
        </div>

        {/* Verification Signatures & Tracking URL Footer */}
        <div
          style={{
            marginTop: '6px',
            paddingTop: '16px',
            borderTop: '1px dashed #d4d4d8',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            fontSize: '11px',
            color: '#52525b',
          }}
        >
          <div style={{ padding: '12px', border: '1px solid #e4e4e7', borderRadius: '8px' }}>
            <div style={{ fontWeight: 700, color: '#09090b', marginBottom: '18px' }}>
              {t('reportSignatureStudio')}
            </div>
            <div style={{ borderTop: '1px solid #d4d4d8', paddingTop: '4px', fontSize: '10px', color: '#71717a' }}>
              {storeName} Studio QC
            </div>
          </div>
          <div style={{ padding: '12px', border: '1px solid #e4e4e7', borderRadius: '8px' }}>
            <div style={{ fontWeight: 700, color: '#09090b', marginBottom: '18px' }}>
              {t('reportSignatureCourier')}
            </div>
            <div style={{ borderTop: '1px solid #d4d4d8', paddingTop: '4px', fontSize: '10px', color: '#71717a' }}>
              {trackUrl}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
