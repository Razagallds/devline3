import { site } from '../config';

/** URL absoluta pública (canonical, sitemap, Open Graph, Schema). */
export function absUrl(path = '/'): string {
    return `${site.url}/${path.replace(/^\/+/, '')}`;
}

/** Número con dos dígitos: 1 -> "01". */
export const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Enlace de WhatsApp con mensaje prellenado. */
export const waLink = (text?: string): string =>
    text ? `${site.whatsapp}?text=${encodeURIComponent(text)}` : site.whatsapp;
