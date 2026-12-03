import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Loader2, Printer, QrCode, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/localApi';
import { exportOrderElementToPdf } from '../utils/orderReportPdf';
import { OrderReportSheet } from './OrderReportSheet';
import type { Order } from '../types';

export function OrderReportModal({
  order,
  open,
  onClose,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}) {
  const { settings, lang, t, showToast, adminToken } = useStore();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copiedOrderNum, setCopiedOrderNum] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopiedOrderNum(false);
    document.body.classList.add('printing-order-report');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('printing-order-report');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !order) return null;

  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopiedOrderNum(true);
      showToast(t('orderNumberCopied'));
      setTimeout(() => setCopiedOrderNum(false), 2200);
    } catch {
      showToast(order.order_number, 'info');
    }
  };

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      if (order.pdf_report_url && adminToken) {
        const res = await apiFetch(order.pdf_report_url, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `13PlayX-Order-${order.order_number}.pdf`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          showToast(t('reportPdfReadyToast'));
          return;
        }
      }

      if (sheetRef.current) {
        await exportOrderElementToPdf(sheetRef.current, order.order_number);
        showToast(t('reportPdfReadyToast'));
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PDF export failed', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return createPortal(
    <div
      id="printable-order-report-portal"
      className="fixed inset-0 z-[130] bg-zinc-950/75 backdrop-blur-sm flex items-start justify-center p-2 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('reportModalTitle')}
    >
      <div
        id="printable-order-report-dialog"
        className="w-full max-w-[860px] rounded-2xl bg-zinc-100 border border-zinc-300 shadow-2xl overflow-hidden my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Streamlined Admin Action Bar */}
        <div className="no-print bg-white border-b border-zinc-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-950 shrink-0"
              style={{ backgroundColor: '#a8f000' }}
            >
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-zinc-950">{t('reportModalTitle')}</h2>
              <p className="text-[11px] font-mono text-zinc-500">{order.order_number}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyOrderNumber()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-xs font-semibold hover:bg-zinc-50 cursor-pointer"
            >
              {copiedOrderNum ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedOrderNum ? t('copied') : t('copyOrderNumber')}</span>
            </button>

            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs text-zinc-950 disabled:opacity-50 cursor-pointer hover:opacity-90"
              style={{ backgroundColor: '#a8f000' }}
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>{downloading ? t('reportGeneratingPdf') : t('reportDownloadPdf')}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('reportPrintBtn')}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-950 hover:bg-zinc-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Print-Ready A4 Sheet Preview */}
        <div className="p-3 sm:p-6 overflow-x-auto flex justify-center">
          <OrderReportSheet order={order} settings={settings} lang={lang} sheetRef={sheetRef} />
        </div>
      </div>
    </div>,
    document.body
  );
}
