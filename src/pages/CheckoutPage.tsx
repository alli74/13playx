import React, { useMemo, useState } from 'react';
import { Check, Copy, CreditCard, ExternalLink, MessageCircle, Mic, ShieldCheck, Tag, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { ResilientImage } from '../components/ResilientImage';
import { getGovernorateLabel } from '../i18n';
import { buildFullWhatsappReportText } from '../utils/orderReportPdf';
import { generateAndUploadOrderPdf } from '../utils/silentPdfUpload';
import type { Order, PaymentMethod, PaymentPlan } from '../types';

export function CheckoutPage({ onOrderCreated }: { onOrderCreated: (order: Order, whatsappUrl?: string) => void }) {
  const { cart, cartSubtotal, settings, clearCart, refreshStore, showToast, navigate, lang, t, openWhatsappNotice } = useStore();

  const governorates = useMemo(() => {
    const rates = settings?.shipping.governorateRates || { Cairo: 65, Giza: 65, Alexandria: 75 };
    return Object.keys(rates);
  }, [settings]);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [governorate, setGovernorate] = useState(governorates[0] || 'Cairo');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings?.payment.instapayEnabled !== false ? 'instapay' : 'whatsapp'
  );
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>('deposit_50');
  const [transactionRef, setTransactionRef] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(() => `13px-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-zinc-950">{t('cartEmptyTitle')}</h1>
        <p className="text-sm text-zinc-500 mt-2">{t('cartEmptySub')}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 px-6 py-3 rounded-lg bg-zinc-950 text-white text-sm font-semibold cursor-pointer"
        >
          {t('browseCatalogBtn')}
        </button>
      </div>
    );
  }

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const subtotalAfterDiscount = Math.max(0, cartSubtotal - discountAmount);
  const freeThreshold = settings?.shipping.freeShippingThreshold || 4000;
  const govRate = settings?.shipping.governorateRates[governorate] ?? settings?.shipping.defaultCost ?? 75;
  const shippingCost = freeThreshold > 0 && subtotalAfterDiscount >= freeThreshold ? 0 : govRate;
  const grandTotal = subtotalAfterDiscount + shippingCost;
  const depositAmount = Math.round(grandTotal * 0.5);
  const remainingDepositBalance = grandTotal - depositAmount;
  const amountDueNow = paymentPlan === 'full_100' ? grandTotal : depositAmount;
  const remainingAmount = Math.max(0, grandTotal - amountDueNow);

  const instapayNumber = settings?.payment.instapayNumber || '01554941515';
  const instapayOwner = settings?.payment.instapayAccountName || 'أحمد';
  const instapayHandle = settings?.payment.instapayHandle || 'alii27.9@instapay';
  const rawInstapayLink = settings?.payment.instapayLink || 'https://ipn.eg/S/alii27.9/instapay/2xMzRS';
  const safeInstapayLink = /^https?:\/\//i.test(rawInstapayLink)
    ? rawInstapayLink
    : 'https://ipn.eg/S/alii27.9/instapay/2xMzRS';
  const rawInstapayQrUrl =
    settings?.payment.instapayQrUrl || '/assets/aistudio/photo_2026-11-29_12-15-59_3f97bcb6.jpg';
  const safeInstapayQrUrl = /^(https?:\/\/|\/uploads\/|\/assets\/)/i.test(rawInstapayQrUrl)
    ? rawInstapayQrUrl
    : '/assets/aistudio/photo_2026-11-29_12-15-59_3f97bcb6.jpg';
  const whatsappNumber = (settings?.payment.whatsappNumber || '201554941515').replace(/\D/g, '');

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await apiFetch('/api/store/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, variantLabel: i.variantLabel || '' })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Coupon error');
      setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
      showToast(`${t('couponAppliedToast')} ${data.code} (-${data.discountAmount.toLocaleString()} ${t('currency')})`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Coupon error', 'error');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch('/api/store/upload-proof', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setProofUrl(data.url);
      showToast(t('proofUploadedToast'));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to upload image.', 'error');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(instapayNumber);
      setCopiedNumber(true);
      showToast(t('numberCopiedToast'));
      setTimeout(() => setCopiedNumber(false), 2500);
    } catch {
      showToast(`${t('copyManuallyToast')} ${instapayNumber}`, 'info');
    }
  };

  const handleCopyHandle = async () => {
    try {
      await navigator.clipboard.writeText(instapayHandle);
      setCopiedHandle(true);
      showToast(t('instapayHandleCopiedToast'));
      setTimeout(() => setCopiedHandle(false), 2500);
    } catch {
      showToast(`${t('copyManuallyToast')} ${instapayHandle}`, 'info');
    }
  };

  const submitOrder = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/store/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          whatsapp: whatsapp || phone,
          governorate,
          city,
          address,
          notes,
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          paymentPlan,
          transactionRef: transactionRef.trim() || null,
          paymentProofUrl: proofUrl || null,
          idempotencyKey,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            variantLabel: i.variantLabel || '',
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed.');

      const createdOrder: Order = data.order;

      // Synchronously deliver the full PDF + barcode directly to Admin Dashboard
      // while preparing the complete WhatsApp report in the same flow.
      const [pdfUrl] = await Promise.all([
        generateAndUploadOrderPdf(createdOrder, settings, lang, idempotencyKey),
      ]);
      if (pdfUrl) {
        createdOrder.pdf_report_url = pdfUrl;
      }

      const waMsg = buildFullWhatsappReportText(createdOrder, lang, window.location.origin);
      const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMsg)}`;

      clearCart();
      await refreshStore();
      onOrderCreated(createdOrder, waUrl);
      if (paymentMethod === 'whatsapp') {
        showToast(t('whatsappOpenHint'), 'info');
      }
      navigate(`/order-confirmation/${encodeURIComponent(createdOrder.order_number)}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Checkout failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'instapay' && !transactionRef.trim() && !proofUrl) {
      showToast(t('enterInstapayRefError'), 'error');
      return;
    }

    if (paymentMethod === 'whatsapp') {
      openWhatsappNotice({
        totalAmount: grandTotal,
        paymentPlan,
        confirmLabel: t('customNoticeConfirmOrder'),
        onConfirm: () => {
          void submitOrder();
        },
      });
      return;
    }

    await submitOrder();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="pb-5 border-b border-zinc-200 mb-6 sm:mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">{t('checkoutTitle')}</h1>
        <p className="text-xs sm:text-sm text-zinc-500 mt-1">{t('checkoutSub')}</p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left: Customer & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <section className="p-4 sm:p-6 rounded-2xl border border-zinc-200 bg-white space-y-4">
            <h2 className="font-display text-base sm:text-lg font-bold text-zinc-950">{t('step1Title')}</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('fullNameLabel')}</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t('fullNamePlaceholder')}
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('phoneLabel')}</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('whatsappLabel')}</label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder={t('whatsappPlaceholder')}
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 text-sm tabular-nums focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('governorateLabel')}</label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
                >
                  {governorates.map((gov) => (
                    <option key={gov} value={gov}>
                      {getGovernorateLabel(gov, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('cityLabel')}</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={t('cityPlaceholder')}
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('addressLabel')}</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('addressPlaceholder')}
                  className="w-full h-11 px-3.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('notesLabel')}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('notesPlaceholder')}
                  className="w-full p-3.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="p-4 sm:p-6 rounded-2xl border border-zinc-200 bg-white space-y-5">
            <h2 className="font-display text-lg font-bold text-zinc-950">{t('step2Title')}</h2>

            <div className="grid sm:grid-cols-2 gap-3">
              {settings?.payment.instapayEnabled !== false && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('instapay')}
                  className={`p-4 rounded-xl border-2 text-start transition-all cursor-pointer flex items-start gap-3 ${
                    paymentMethod === 'instapay'
                      ? 'border-zinc-950 bg-zinc-50'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-zinc-950 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-display font-bold text-sm text-zinc-950">{t('instapayTitle')}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{t('instapaySub')}</p>
                  </div>
                </button>
              )}

              {settings?.payment.whatsappEnabled !== false && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('whatsapp')}
                  className={`p-4 rounded-xl border-2 text-start transition-all cursor-pointer flex items-start gap-3 ${
                    paymentMethod === 'whatsapp'
                      ? 'border-zinc-950 bg-zinc-50'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <MessageCircle className="w-5 h-5 text-zinc-950 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-display font-bold text-sm text-zinc-950">{t('whatsappOrderTitle')}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{t('whatsappOrderSub')}</p>
                  </div>
                </button>
              )}
            </div>

            {/* Payment Plan Selector: 50% Deposit OR 100% Full Amount */}
            <div className="pt-2 border-t border-zinc-200 space-y-3">
              <div>
                <p className="text-xs font-bold text-zinc-950">{t('paymentPlanTitle')}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">{t('checkoutPaymentPlanNote')}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 tabular-nums">
                <button
                  type="button"
                  onClick={() => setPaymentPlan('deposit_50')}
                  className={`p-4 rounded-xl border-2 text-start transition-all cursor-pointer space-y-1.5 ${
                    paymentPlan === 'deposit_50'
                      ? 'border-zinc-950 bg-zinc-50 shadow-xs'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-zinc-950">
                      {t('paymentPlanDepositTitle')}
                    </span>
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-zinc-950 text-white">50%</span>
                  </div>
                  <p className="text-xs text-zinc-500">{t('paymentPlanDepositSub')}</p>
                  <p className="text-sm font-extrabold text-zinc-950 pt-1">
                    {depositAmount.toLocaleString()} {t('currency')}{' '}
                    <span className="text-[11px] font-normal text-zinc-500">
                      (+{remainingDepositBalance.toLocaleString()} {t('currency')})
                    </span>
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentPlan('full_100')}
                  className={`p-4 rounded-xl border-2 text-start transition-all cursor-pointer space-y-1.5 ${
                    paymentPlan === 'full_100'
                      ? 'border-zinc-950 bg-zinc-50 shadow-xs'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-zinc-950">
                      {t('paymentPlanFullTitle')}
                    </span>
                    <span
                      className="text-xs font-extrabold px-2 py-0.5 rounded text-zinc-950"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    >
                      100%
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{t('paymentPlanFullSub')}</p>
                  <p className="text-sm font-extrabold text-zinc-950 pt-1">
                    {grandTotal.toLocaleString()} {t('currency')}
                  </p>
                </button>
              </div>
            </div>

            {paymentMethod === 'instapay' && (
              <div className="p-4 sm:p-5 rounded-xl bg-zinc-950 text-white space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-400">
                      {paymentPlan === 'full_100' ? t('paymentPlanFullTitle') : t('instapayDepositOption')}
                    </p>
                    <p className="font-display text-2xl font-extrabold tabular-nums" style={{ color: 'var(--brand-accent)' }}>
                      {amountDueNow.toLocaleString()} {t('currency')}
                    </p>
                    <p className="text-[11px] text-zinc-400 tabular-nums">
                      {paymentPlan === 'full_100'
                        ? `${t('customNoticeRemainingLabel')}: ${t('remainingOnDeliveryZero')}`
                        : `${t('instapayFullTotalOption')}: ${grandTotal.toLocaleString()} ${t('currency')}`}
                    </p>
                  </div>
                  <div className="text-start sm:text-end">
                    <p className="text-xs text-zinc-400">{t('accountHolderLabel')}</p>
                    <p className="font-semibold text-base text-white mt-0.5">{instapayOwner}</p>
                  </div>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                    <div className="bg-white p-2.5 rounded-xl shrink-0 shadow-sm">
                      <img
                        src={safeInstapayQrUrl}
                        alt="InstaPay QR Code"
                        className="w-32 h-32 sm:w-40 sm:h-40 object-contain rounded-lg"
                      />
                    </div>

                    <div className="flex-1 w-full space-y-3 text-center sm:text-start">
                      <div>
                        <p className="text-xs font-bold text-white">{t('instapayScanOrOpen')}</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{t('instapayQrHint')}</p>
                      </div>

                      <a
                        href={safeInstapayLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-extrabold text-zinc-950 transition-opacity hover:opacity-95"
                        style={{ backgroundColor: 'var(--brand-accent)' }}
                      >
                        <ExternalLink className="w-4 h-4 shrink-0" />
                        <span>{t('instapayOpenLinkBtn')}</span>
                      </a>

                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-start">
                        <div className="min-w-0">
                          <p className="text-[11px] text-zinc-400">{t('instapayHandleLabel')}</p>
                          <p dir="ltr" className="font-mono text-sm font-bold text-white truncate mt-0.5">
                            {instapayHandle}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyHandle}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold text-white cursor-pointer shrink-0 transition-colors"
                        >
                          {copiedHandle ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedHandle ? t('copied') : t('instapayCopyHandleBtn')}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-800">
                    <div>
                      <p className="text-xs text-zinc-400">{t('instapayNumberLabel')}</p>
                      <p dir="ltr" className="font-mono text-base sm:text-lg font-bold tracking-wider text-white tabular-nums mt-0.5">
                        {instapayNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-zinc-950 cursor-pointer shrink-0"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    >
                      {copiedNumber ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedNumber ? t('copied') : t('copyNumber')}</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  {paymentPlan === 'full_100' ? t('instapayFullHint') : t('instapayDepositHint')} (
                  <strong className="text-white">
                    {instapayHandle} / {instapayNumber} / {instapayOwner}
                  </strong>
                  )
                </p>

                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      {t('transactionRefLabel')}
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="IPN-482910"
                      className="w-full h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      {t('uploadProofLabel')}
                    </label>
                    <label className="h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-xs font-medium text-zinc-200 flex items-center justify-center gap-2 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span className="truncate">
                        {uploadingProof ? t('uploading') : proofUrl ? t('proofUploaded') : t('chooseImage')}
                      </span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleProofUpload} />
                    </label>
                  </div>
                </div>

                {proofUrl && (
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                    <img src={proofUrl} alt="Transfer proof" className="w-12 h-12 rounded object-cover" />
                    <div className="text-xs">
                      <p className="font-semibold text-white">{t('proofAttached')}</p>
                      <button type="button" onClick={() => setProofUrl('')} className="text-zinc-400 hover:text-red-400 underline">
                        {t('removeBtn')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'whatsapp' && (
              <div className="p-5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2 text-sm text-zinc-700">
                <p className="font-semibold text-zinc-950">{t('whatsappMethodTitle')}</p>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {t('whatsappMethodDesc')} ({settings?.general.phone || '01554941515'})
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 p-4 sm:p-6 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-zinc-950">{t('orderSummaryTitle')}</h2>

          <div className="divide-y divide-zinc-200 max-h-80 overflow-y-auto pe-1">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variantLabel || 'def'}`} className="py-3 flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-[#edf0f4] p-0.5 border border-zinc-200 overflow-hidden shrink-0">
                  <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-zinc-950 truncate">{item.name}</p>
                  <p className="text-xs text-zinc-500 tabular-nums">
                    {t('qtyShort')} {item.quantity} {item.variantLabel ? `/ ${item.variantLabel}` : ''}
                  </p>
                </div>
                <p className="text-sm font-bold text-zinc-950 tabular-nums shrink-0">
                  {(item.unitPrice * item.quantity).toLocaleString()} {t('currency')}
                </p>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-2 border-t border-zinc-200">
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">{t('discountCouponLabel')}</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder={t('couponPlaceholder')}
                  className="w-full h-10 ps-9 pe-3 rounded-lg bg-white border border-zinc-300 text-sm uppercase focus:outline-none focus:border-zinc-950"
                />
              </div>
              <button
                type="button"
                disabled={couponLoading}
                onClick={handleApplyCoupon}
                className="h-10 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
              >
                {couponLoading ? '...' : t('applyCoupon')}
              </button>
            </div>
            {appliedCoupon && (
              <div className="mt-2 flex items-center justify-between text-xs text-emerald-700 font-medium">
                <span>
                  {t('appliedCouponText')} {appliedCoupon.code}
                </span>
                <button type="button" onClick={() => setAppliedCoupon(null)} className="underline text-zinc-500 cursor-pointer">
                  {t('removeBtn')}
                </button>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="pt-3 border-t border-zinc-200 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-zinc-600">
              <span>{t('productsSubtotal')}</span>
              <span>
                {cartSubtotal.toLocaleString()} {t('currency')}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>{t('couponDiscount')}</span>
                <span>
                  -{discountAmount.toLocaleString()} {t('currency')}
                </span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>
                {t('shippingLabel')} ({getGovernorateLabel(governorate, lang)})
              </span>
              <span>
                {shippingCost === 0 ? t('freeLabel') : `${shippingCost.toLocaleString()} ${t('currency')}`}
              </span>
            </div>
            <div className="pt-3 border-t border-zinc-200 flex justify-between items-baseline">
              <span className="font-display font-bold text-base text-zinc-950">{t('totalAmountLabel')}</span>
              <span className="font-display font-extrabold text-2xl text-zinc-950">
                {grandTotal.toLocaleString()} {t('currency')}
              </span>
            </div>
          </div>

          {/* Custom Voice & 50% Deposit Note */}
          <div className="p-4 rounded-xl bg-white border border-zinc-200 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-950 shrink-0 mt-0.5"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                <Mic className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-950">{t('checkoutDepositTitle')}</p>
                <p className="text-[11px] text-zinc-600 mt-0.5 leading-relaxed">{t('checkoutDepositSub')}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-zinc-100 grid grid-cols-2 gap-2 text-xs tabular-nums">
              <div className="p-2 rounded-lg bg-zinc-950 text-white">
                <p className="text-[10px] text-zinc-400">
                  {paymentPlan === 'full_100' ? t('paymentPlanFullTitle') : t('customNoticeDepositLabel')}
                </p>
                <p className="font-display font-bold text-sm mt-0.5" style={{ color: 'var(--brand-accent)' }}>
                  {amountDueNow.toLocaleString()} {t('currency')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                <p className="text-[10px] text-zinc-500">{t('customNoticeRemainingLabel')}</p>
                <p className="font-display font-bold text-sm text-zinc-900 mt-0.5">
                  {remainingAmount === 0
                    ? t('remainingOnDeliveryZero')
                    : `${remainingAmount.toLocaleString()} ${t('currency')}`}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-lg font-display font-bold text-sm text-zinc-950 cursor-pointer disabled:opacity-50 transition-opacity hover:opacity-95"
            style={{ backgroundColor: 'var(--brand-accent)' }}
          >
            {submitting
              ? t('processingOrder')
              : paymentMethod === 'instapay'
              ? t('submitInstapayOrder')
              : t('submitWhatsappOrder')}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('serverVerifiedNote')}</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
