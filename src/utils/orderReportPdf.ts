import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { getGovernorateLabel, getOrderStatusLabel, getPaymentStatusLabel, type Lang } from '../i18n';
import type { Order } from '../types';

export function buildOrderTrackUrl(order: Order, origin: string): string {
  return `${origin}/track-order?order=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(order.phone)}`;
}

/**
 * Compact, scannable payload encoded inside the PDF QR Code containing
 * complete customer, item, payment, deposit, and tracking details.
 */
export function buildOrderQrPayload(order: Order, lang: Lang, origin: string): string {
  const isFullPayment = order.payment_plan === 'full_100';
  const dueNow =
    typeof order.amount_due_now === 'number' && order.amount_due_now > 0
      ? order.amount_due_now
      : isFullPayment
      ? order.total_amount
      : Math.round(order.total_amount * 0.5);
  const remainingAmount = Math.max(0, order.total_amount - dueNow);
  const itemLines = (order.items || [])
    .slice(0, 6)
    .map(
      (item, idx) =>
        `${idx + 1}) ${item.product_name} [${item.product_sku}] x${item.quantity} = ${item.line_total} EGP`
    )
    .join('\n');

  const lines = [
    `13PlayX ORDER REPORT`,
    `Order: ${order.order_number}`,
    `Date: ${order.created_at.slice(0, 16)}`,
    `Status: ${getOrderStatusLabel(order.order_status, lang)}`,
    `Customer: ${order.customer_name}`,
    `Phone: ${order.phone} | WA: ${order.whatsapp || order.phone}`,
    `Address: ${order.address}, ${order.city}, ${getGovernorateLabel(order.governorate, lang)}`,
    `Payment: ${order.payment_method.toUpperCase()} (${isFullPayment ? '100% Full' : '50% Deposit'} / ${getPaymentStatusLabel(order.payment_status, lang)})`,
    order.transaction_ref ? `Ref: ${order.transaction_ref}` : '',
    order.shipping_carrier ? `Carrier: ${order.shipping_carrier}` : '',
    order.tracking_code ? `Waybill: ${order.tracking_code}` : '',
    `Items:\n${itemLines}`,
    `Total: ${order.total_amount} EGP | ${isFullPayment ? 'Paid Full' : '50% Deposit'}: ${dueNow} EGP | Due on Delivery: ${remainingAmount} EGP`,
    `Track: ${buildOrderTrackUrl(order, origin)}`,
  ];

  return lines.filter(Boolean).join('\n');
}

/**
 * Complete, neatly structured WhatsApp report containing all customer,
 * order, 50% deposit, and tracking details.
 */
export function buildFullWhatsappReportText(order: Order, lang: Lang, origin: string): string {
  const isFullPayment = order.payment_plan === 'full_100';
  const dueNow =
    typeof order.amount_due_now === 'number' && order.amount_due_now > 0
      ? order.amount_due_now
      : isFullPayment
      ? order.total_amount
      : Math.round(order.total_amount * 0.5);
  const remainingAmount = Math.max(0, order.total_amount - dueNow);
  const gov = getGovernorateLabel(order.governorate, lang);
  const statusLabel = getOrderStatusLabel(order.order_status, lang);
  const paymentLabel = getPaymentStatusLabel(order.payment_status, lang);
  const trackUrl = buildOrderTrackUrl(order, origin);

  const itemsText = (order.items || [])
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.product_name}*${item.variant_label ? ` (${item.variant_label})` : ''}\n   SKU: ${item.product_sku} | ${lang === 'ar' ? 'الكمية' : 'Qty'}: ${item.quantity} | ${item.line_total.toLocaleString()} ${lang === 'ar' ? 'ج.م' : 'EGP'}`
    )
    .join('\n');

  if (lang === 'ar') {
    return [
      `*13PlayX | تقرير طلب جديد كامل*`,
      `--------------------------------`,
      `*رقم الطلب:* ${order.order_number}`,
      `*التاريخ:* ${order.created_at.slice(0, 16)}`,
      `*الحالة:* ${statusLabel}`,
      ``,
      `*بيانات العميل والتوصيل:*`,
      `- الاسم: ${order.customer_name}`,
      `- الهاتف: ${order.phone}`,
      `- واتساب: ${order.whatsapp || order.phone}`,
      `- العنوان: ${order.address}، ${order.city}، ${gov}`,
      order.notes ? `- ملاحظات العميل: ${order.notes}` : '',
      ``,
      `*تفاصيل المنتجات:*`,
      itemsText,
      ``,
      `*الملخص المالي وخطة الدفع:*`,
      `- المجموع الفرعي: ${order.subtotal.toLocaleString()} ج.م`,
      order.discount_amount > 0 ? `- الخصم (${order.coupon_code || ''}): -${order.discount_amount.toLocaleString()} ج.م` : '',
      `- الشحن: ${order.shipping_cost === 0 ? 'مجاني' : `${order.shipping_cost.toLocaleString()} ج.م`}`,
      `- *الإجمالي الكلي:* ${order.total_amount.toLocaleString()} ج.م`,
      isFullPayment
        ? `- *خطة الدفع المختارة:* دفع المبلغ كاملًا (100%) = ${dueNow.toLocaleString()} ج.م`
        : `- *خطة الدفع المختارة (ديبوزيت 50% لبدء التنفيذ بصوتك الخاص):* ${dueNow.toLocaleString()} ج.م`,
      `- *المتبقي عند الاستلام:* ${remainingAmount === 0 ? '0 ج.م (مدفوع بالكامل)' : `${remainingAmount.toLocaleString()} ج.م`}`,
      `- طريقة الدفع: ${order.payment_method.toUpperCase()} (${paymentLabel})`,
      order.transaction_ref ? `- رقم مرجع التحويل: ${order.transaction_ref}` : '',
      order.shipping_carrier ? `- شركة الشحن: ${order.shipping_carrier}` : '',
      order.tracking_code ? `- رقم البوليصة: ${order.tracking_code}` : '',
      ``,
      `*رابط متابعة الطلب المباشر:*`,
      trackUrl,
    ]
      .filter((line) => line !== undefined && line !== null && line !== '')
      .join('\n');
  }

  return [
    `*13PlayX | Complete Order Report*`,
    `--------------------------------`,
    `*Order ID:* ${order.order_number}`,
    `*Date:* ${order.created_at.slice(0, 16)}`,
    `*Status:* ${statusLabel}`,
    ``,
    `*Customer & Delivery Details:*`,
    `- Name: ${order.customer_name}`,
    `- Phone: ${order.phone}`,
    `- WhatsApp: ${order.whatsapp || order.phone}`,
    `- Address: ${order.address}, ${order.city}, ${gov}`,
    order.notes ? `- Notes: ${order.notes}` : '',
    ``,
    `*Items Ordered:*`,
    itemsText,
    ``,
    `*Financial & Payment Breakdown:*`,
    `- Subtotal: ${order.subtotal.toLocaleString()} EGP`,
    order.discount_amount > 0 ? `- Discount (${order.coupon_code || ''}): -${order.discount_amount.toLocaleString()} EGP` : '',
    `- Shipping: ${order.shipping_cost === 0 ? 'Free' : `${order.shipping_cost.toLocaleString()} EGP`}`,
    `- *Grand Total:* ${order.total_amount.toLocaleString()} EGP`,
    isFullPayment
      ? `- *Selected Plan:* Pay Full Amount (100%) = ${dueNow.toLocaleString()} EGP`
      : `- *Selected Plan (50% Deposit to Start Custom Voice Order):* ${dueNow.toLocaleString()} EGP`,
    `- *Remaining Due on Delivery:* ${remainingAmount === 0 ? '0 EGP (Paid in Full)' : `${remainingAmount.toLocaleString()} EGP`}`,
    `- Payment Method: ${order.payment_method.toUpperCase()} (${paymentLabel})`,
    order.transaction_ref ? `- Transaction Ref: ${order.transaction_ref}` : '',
    order.shipping_carrier ? `- Shipping Carrier: ${order.shipping_carrier}` : '',
    order.tracking_code ? `- Waybill Code: ${order.tracking_code}` : '',
    ``,
    `*Live Order Tracking Link:*`,
    trackUrl,
  ]
    .filter((line) => line !== undefined && line !== null && line !== '')
    .join('\n');
}

async function buildOrderReportPdfDocument(element: HTMLElement): Promise<jsPDF> {
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to render order report image.'));
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const printableWidth = pageWidth - margin * 2;
  const imgHeightMm = (img.height * printableWidth) / img.width;

  let heightLeft = imgHeightMm;
  let positionY = margin;

  pdf.addImage(dataUrl, 'PNG', margin, positionY, printableWidth, imgHeightMm, undefined, 'FAST');
  heightLeft -= pageHeight - margin * 2;

  while (heightLeft > 2) {
    positionY -= pageHeight - margin * 2;
    pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', margin, positionY, printableWidth, imgHeightMm, undefined, 'FAST');
    heightLeft -= pageHeight - margin * 2;
  }

  return pdf;
}

export async function exportOrderElementToPdfBlob(element: HTMLElement): Promise<Blob> {
  const pdf = await buildOrderReportPdfDocument(element);
  return pdf.output('blob');
}

export async function exportOrderElementToPdf(element: HTMLElement, orderNumber: string): Promise<void> {
  const pdf = await buildOrderReportPdfDocument(element);
  pdf.save(`13PlayX-Order-${orderNumber}.pdf`);
}
