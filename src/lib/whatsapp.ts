import { getAttributionTag } from './tracking';

export type CurrencyCode = 'GHS' | 'USD' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rate: number;
  isEstimate: boolean;
}

export interface BagItem {
  id: string;
  category: 'tailoring' | 'fabric';
  name: string;
  priceGhs: number;
  qty: number;
  yards?: number;
  meta?: string;
  image: string;
}

export interface Measurements {
  bust?: string;
  waist?: string;
  hips?: string;
  length?: string;
}

export const DEFAULT_BUSINESS = 'Tailored by Akonwaa';
export const DEFAULT_PHONE = '233241997591';
const MAX_MESSAGE_CHARS = 1800;

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  GHS: { code: 'GHS', symbol: '₵', label: 'GHS ₵', rate: 1, isEstimate: false },
  USD: { code: 'USD', symbol: '$', label: 'USD $', rate: 0.065, isEstimate: true },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP £', rate: 0.052, isEstimate: true }
};

export const CURRENCY_ORDER: CurrencyCode[] = ['GHS', 'USD', 'GBP'];

export function sanitizePhone(phone?: string): string {
  return String(phone || DEFAULT_PHONE).replace(/\D+/g, '');
}

export function formatCurrency(amountGhs: number, currencyCode: CurrencyCode = 'GHS'): string {
  const cfg = CURRENCIES[currencyCode] ?? CURRENCIES.GHS;
  const value = Number(amountGhs || 0) * cfg.rate;
  const formatted =
    cfg.symbol +
    value.toLocaleString('en-US', {
      minimumFractionDigits: cfg.code === 'GHS' ? 0 : 2,
      maximumFractionDigits: cfg.code === 'GHS' ? 0 : 2
    });
  return cfg.isEstimate ? `${formatted} (est.)` : formatted;
}

export function formatBagOrderMessage(options: {
  businessName?: string;
  items: BagItem[];
  currency: CurrencyCode;
  customerName?: string;
  deliveryLocation?: string;
  eventDate?: string;
  note?: string;
}): string {
  const businessName = options.businessName || DEFAULT_BUSINESS;
  const items = Array.isArray(options.items) ? options.items : [];
  const tailoring = items.filter((i) => i.category !== 'fabric');
  const fabrics = items.filter((i) => i.category === 'fabric');

  const lines: string[] = [`Hello *${businessName}*, I would like to place an order:`, ''];
  let totalGhs = 0;

  if (tailoring.length > 0) {
    lines.push('*TAILORING PIECES*');
    tailoring.forEach((item, idx) => {
      const qty = Math.max(1, Number(item.qty || 1));
      const lineGhs = qty * Number(item.priceGhs || 0);
      totalGhs += lineGhs;
      const detail = item.meta ? ` (${item.meta})` : '';
      lines.push(`${idx + 1}. ${qty}x *${item.name}*${detail} — ${formatCurrency(lineGhs, options.currency)}`);
    });
    lines.push('');
  }

  if (fabrics.length > 0) {
    lines.push('*FABRICS (BY THE YARD)*');
    fabrics.forEach((item, idx) => {
      const yards = Math.max(1, Number(item.yards || item.qty || 2));
      const lineGhs = yards * Number(item.priceGhs || 0);
      totalGhs += lineGhs;
      lines.push(`${idx + 1}. *${item.name}* — ${yards} yards (${formatCurrency(lineGhs, options.currency)})`);
    });
    lines.push('');
  }

  lines.push(`*Estimated Total:* ${formatCurrency(totalGhs, options.currency)}`);
  if (options.customerName?.trim()) lines.push(`*Client Name:* ${options.customerName.trim()}`);
  if (options.deliveryLocation?.trim()) lines.push(`*Delivery / Pickup:* ${options.deliveryLocation.trim()}`);
  if (options.eventDate?.trim()) lines.push(`*Needed By:* ${options.eventDate.trim()}`);
  if (options.note?.trim()) lines.push(`*Notes:* ${options.note.trim()}`);
  lines.push('', 'Please confirm availability, timeline, and payment details.');

  return lines.join('\n');
}

export function formatBespokeRequestMessage(options: {
  businessName?: string;
  serviceType?: string;
  styleName?: string;
  fabricName?: string;
  sizingMode?: 'standard' | 'custom';
  standardSize?: string;
  measurements?: Measurements;
  eventDate?: string;
  customerName?: string;
  deliveryLocation?: string;
  note?: string;
}): string {
  const businessName = options.businessName || DEFAULT_BUSINESS;
  const lines: string[] = [`Hello *${businessName}*, I would like to book custom tailoring:`, ''];

  if (options.serviceType) lines.push(`*Service:* ${options.serviceType}`);
  if (options.styleName) lines.push(`*Style Inspiration:* ${options.styleName}`);
  if (options.fabricName) lines.push(`*Selected Fabric:* ${options.fabricName}`);

  if (options.sizingMode === 'custom' && options.measurements) {
    const m = options.measurements;
    const parts: string[] = [];
    if (m.bust?.trim()) parts.push(`Bust ${m.bust.trim()}"`);
    if (m.waist?.trim()) parts.push(`Waist ${m.waist.trim()}"`);
    if (m.hips?.trim()) parts.push(`Hips ${m.hips.trim()}"`);
    if (m.length?.trim()) parts.push(`Length ${m.length.trim()}"`);
    lines.push(`*Custom Measurements:* ${parts.length ? parts.join(' · ') : 'To be shared in chat / Sowutuom fitting'}`);
  } else if (options.standardSize) {
    lines.push(`*Standard Size:* ${options.standardSize}`);
  }

  if (options.eventDate?.trim()) lines.push(`*Event / Target Date:* ${options.eventDate.trim()}`);
  if (options.customerName?.trim()) lines.push(`*Client Name:* ${options.customerName.trim()}`);
  if (options.deliveryLocation?.trim()) lines.push(`*Delivery / Fitting:* ${options.deliveryLocation.trim()}`);
  if (options.note?.trim()) lines.push(`*Design Notes:* ${options.note.trim()}`);
  lines.push('', 'Looking forward to confirming my slot availability, fitting, and 50% deposit!');

  return lines.join('\n');
}

export function formatHisHersMessage(options: {
  businessName?: string;
  fabricName?: string;
  herStyle?: string;
  hisStyle?: string;
  eventDate?: string;
  customerName?: string;
  note?: string;
}): string {
  const businessName = options.businessName || DEFAULT_BUSINESS;
  const lines: string[] = [
    `Hello *${businessName}*, we would like to book a *His & Hers* bespoke set:`,
    '',
    `*Shared Fabric:* ${options.fabricName || 'To be selected'}`,
    `*Her Style:* ${options.herStyle || 'Bespoke Occasion Dress'}`,
    `*His Style:* ${options.hisStyle || 'Tailored Shirt & Trousers'}`
  ];
  if (options.eventDate?.trim()) lines.push(`*Occasion Date:* ${options.eventDate.trim()}`);
  if (options.customerName?.trim()) lines.push(`*Client Name:* ${options.customerName.trim()}`);
  if (options.note?.trim()) lines.push(`*Notes:* ${options.note.trim()}`);
  lines.push('', 'Please share fabric yardage & couple tailoring timeline.');

  return lines.join('\n');
}

export function formatQuickEnquiryMessage(options: {
  businessName?: string;
  itemType?: string;
  itemName?: string;
  priceLabel?: string;
  question?: string;
}): string {
  const businessName = options.businessName || DEFAULT_BUSINESS;
  const lines: string[] = [`Hello *${businessName}*, I have an enquiry from your website:`];
  if (options.itemName) {
    lines.push(`*${options.itemType || 'Item'}:* ${options.itemName}${options.priceLabel ? ` (${options.priceLabel})` : ''}`);
  }
  lines.push(`*Question:* ${options.question || 'Could you share availability and tailoring turnaround?'}`);
  return lines.join('\n');
}

export function buildWaLink(phoneNumber: string, message: string): string {
  const digits = sanitizePhone(phoneNumber);
  const refTag = getAttributionTag();
  const fullMessage = refTag && !message.includes('[Ref:') ? `${message}\n\n${refTag}` : message;
  const text =
    fullMessage.length > MAX_MESSAGE_CHARS
      ? `${fullMessage.slice(0, MAX_MESSAGE_CHARS - 26)}\n... (message truncated)`
      : fullMessage;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
