import type { WhatsappSettings, Product } from '@/types';

export function normalizeWhatsappNumber(rawNumber?: string): string {
  const digits = (rawNumber || '919876543210').replace(/[^0-9]/g, '');
  return digits.length >= 10 ? digits : '919876543210';
}

export function buildWhatsappUrl(businessNumber: string | undefined, message: string): string {
  const num = normalizeWhatsappNumber(businessNumber);
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${num}?text=${encoded}`;
}

export function formatGeneralWhatsappMessage(settings?: WhatsappSettings | null): string {
  return (
    settings?.default_message?.trim() ||
    'Namaste Maha Lakshmi Divine Fragrances!\n\nI would like to enquire about your divine fabric sprays and air fresheners.'
  );
}

export function formatProductWhatsappMessage(
  product: Pick<Product, 'name' | 'name_hindi' | 'slug' | 'category_name'>,
  settings?: WhatsappSettings | null,
  selectedSize?: string
): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const productUrl = `${origin}/products/${product.slug}`;

  const tpl =
    settings?.product_enquiry_template?.trim() ||
    'Namaste Maha Lakshmi Divine Fragrances!\n\nI am interested in your product: {product_name}.\n\nPlease share more details and ordering information.\n\nProduct Link: {product_url}';

  let msg = tpl
    .replace(/\{product_name\}/g, product.name)
    .replace(/\{product_name_hindi\}/g, product.name_hindi || product.name)
    .replace(/\{product_url\}/g, productUrl)
    .replace(/\{category\}/g, product.category_name || 'Divine Fragrances');

  if (selectedSize) {
    msg += `\nPreferred Size: ${selectedSize}`;
  }
  return msg;
}

export function formatContactWhatsappMessage(
  payload: { name: string; subject?: string; message: string; phone?: string },
  settings?: WhatsappSettings | null
): string {
  const tpl =
    settings?.contact_enquiry_template?.trim() ||
    'Namaste Maha Lakshmi Divine Fragrances!\n\nMy name is {name}. Subject: {subject}.\n{message}';

  return tpl
    .replace(/\{name\}/g, payload.name || 'Customer')
    .replace(/\{subject\}/g, payload.subject || 'Product Enquiry')
    .replace(/\{message\}/g, payload.message || '')
    .replace(/\{phone\}/g, payload.phone || '');
}

export function trackAnalyticsEvent(payload: {
  event_type: 'page_view' | 'product_view' | 'whatsapp_click' | 'enquiry_submit' | 'search' | 'share';
  page_path: string;
  product_id?: number | null;
  category_id?: number | null;
  cta_location?: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const body = JSON.stringify({
      ...payload,
      referrer: document.referrer || '',
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/public/analytics/track', blob);
    } else {
      fetch('/api/public/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking analytics
  }
}
