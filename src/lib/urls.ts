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

/** Normaliza una ruta de Astro: sin .html, sin "index" y sin barra final ("/" para la portada). */
export const cleanPath = (pathname: string): string =>
    pathname.replace(/\.html$/, '').replace(/(^|\/)index$/, '').replace(/\/+$/, '') || '/';

const BOOKING_WA_TEXT = 'Hola, quiero agendar una llamada de 20 minutos con DevLine.';

/**
 * Enlace para agendar la llamada de 20 minutos: el de `site.booking` si está configurado;
 * si no, WhatsApp con un mensaje para coordinarla.
 */
export const bookingLink = (): string => site.booking || waLink(BOOKING_WA_TEXT);
