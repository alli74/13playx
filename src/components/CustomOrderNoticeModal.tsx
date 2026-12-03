import React, { useEffect } from 'react';
import { MessageCircle, Mic, ShieldCheck, Sparkles, X } from 'lucide-react';
import { TRANSLATIONS, type Lang, type TranslationKey } from '../i18n';
import type { PaymentPlan } from '../types';

export interface CustomOrderNoticeState {
  url?: string;
  totalAmount?: number;
  paymentPlan?: PaymentPlan;
  productName?: string;
  confirmLabel?: string;
  onConfirm?: () => void;
}

export function CustomOrderNoticeModal({
  notice,
  lang,
  onClose,
}: {
  notice: CustomOrderNoticeState | null;
  lang: Lang;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!notice) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notice, onClose]);

  if (!notice) return null;

  const t = (key: TranslationKey) => TRANSLATIONS[lang][key];
  const hasAmount = typeof notice.totalAmount === 'number' && notice.totalAmount > 0;
  const isFullPayment = notice.paymentPlan === 'full_100';
  const dueNow = hasAmount
    ? isFullPayment
      ? notice.totalAmount!
      : Math.round(notice.totalAmount! * 0.5)
    : 0;
  const remainingAmount = hasAmount ? Math.max(0, notice.totalAmount! - dueNow) : 0;

  return (
    <div
      className="fixed inset-0 z-[100] bg-zinc-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-order-notice-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Editorial Header */}
        <div className="bg-zinc-950 text-white px-6 py-5 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('customNoticeBack')}
            className="absolute top-4 end-4 w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3.5 pe-8">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-zinc-950 shrink-0 shadow-sm"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                {t('customNoticeKicker')}
              </p>
              <h2 id="custom-order-notice-title" className="font-display text-lg sm:text-xl font-extrabold text-white mt-0.5">
                {t('customNoticeTitle')}
              </h2>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {notice.productName && (
            <div className="px-3.5 py-2 rounded-lg bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-800 truncate">
              {notice.productName}
            </div>
          )}

          <p className="text-sm text-zinc-700 leading-relaxed">{t('customNoticeBody')}</p>

          {/* 3 Polite Key Highlights */}
          <div className="space-y-2.5">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
              <Sparkles className="w-4 h-4 text-zinc-950 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-zinc-950">{t('customNoticePoint1Title')}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{t('customNoticePoint1Desc')}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
              <Mic className="w-4 h-4 text-zinc-950 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-zinc-950">{t('customNoticePoint2Title')}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{t('customNoticePoint2Desc')}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200/80">
              <ShieldCheck className="w-4 h-4 text-zinc-950 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-zinc-950">{t('customNoticePoint3Title')}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{t('customNoticePoint3Desc')}</p>
              </div>
            </div>
          </div>

          {/* Exact 50% Deposit Calculation when price/total is known */}
          {hasAmount && (
            <div className="p-4 rounded-xl bg-zinc-950 text-white space-y-2 tabular-nums">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>{t('customNoticeTotalLabel')}</span>
                <span className="font-semibold text-zinc-200">
                  {notice.totalAmount!.toLocaleString()} {t('currency')}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm font-bold pt-1 border-t border-zinc-800">
                <span style={{ color: 'var(--brand-accent)' }}>
                  {isFullPayment ? t('paymentPlanFullTitle') : t('customNoticeDepositLabel')}
                </span>
                <span className="font-display text-base" style={{ color: 'var(--brand-accent)' }}>
                  {dueNow.toLocaleString()} {t('currency')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>{t('customNoticeRemainingLabel')}</span>
                <span>
                  {remainingAmount === 0
                    ? t('remainingOnDeliveryZero')
                    : `${remainingAmount.toLocaleString()} ${t('currency')}`}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="sm:w-32 h-11 px-4 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              {t('customNoticeBack')}
            </button>

            {notice.onConfirm ? (
              <button
                type="button"
                onClick={() => {
                  const fn = notice.onConfirm;
                  onClose();
                  fn?.();
                }}
                className="flex-1 h-11 px-5 rounded-xl font-display font-bold text-sm text-zinc-950 inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{notice.confirmLabel || t('customNoticeConfirmOrder')}</span>
              </button>
            ) : (
              <a
                href={notice.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex-1 h-11 px-5 rounded-xl font-display font-bold text-sm text-zinc-950 inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('customNoticeContinueWa')}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
