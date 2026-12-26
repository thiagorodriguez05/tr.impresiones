import { SITE } from './config';

export function formatMoney(value: number): string {
  return new Intl.NumberFormat(SITE.locale, {
    style: 'currency',
    currency: SITE.currency,
  }).format(value);
}

export function openWhatsApp(text: string) {
  window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank');
}
