/**
 * Analítica: Vercel Web Analytics (visitas) + eventos propios.
 *
 * Eventos (en Vercel > Analytics > Events):
 *   - "WhatsApp"            clic en cualquier enlace a wa.me            { pagina, lugar }
 *   - "Nova POS"            clic hacia /nova-pos o en un botón de Nova POS { pagina, lugar, accion }
 *   - "Agendar llamada"     clic en "Agendar llamada de 20 min"          { pagina, lugar }
 *   - "Formulario enviado"  envío correcto de un formulario             { pagina, tipo }
 *
 * `lugar` sale de data-lugar en el enlace o en el bloque que lo contiene (cabecera, pie, flotante, cta...).
 * Un enlace puede contar en dos eventos (p. ej. "Elegir Restaurante" es "Nova POS" y también "WhatsApp").
 *
 * Los eventos propios requieren el plan Pro de Vercel; en `npm run dev` solo se muestran en la consola.
 */
import { inject, track } from '@vercel/analytics';

// Visitas: el script de Vercel toma la URL limpia del navegador (/servicios, no /servicios.html).
// En Vercel se sirve desde /_vercel/insights; en `npm run dev` solo escribe en la consola.
inject({ framework: 'astro' });

type Props = Record<string, string>;

const pagina = (): string => location.pathname.replace(/\/+$/, '') || '/';

export function trackEvent(name: string, props: Props = {}): void {
    try {
        track(name, { pagina: pagina(), ...props });
    } catch {
        // La analítica nunca debe romper la página
    }
}

function lugarDe(el: HTMLElement): string {
    return el.dataset.lugar ?? el.closest<HTMLElement>('[data-lugar]')?.dataset.lugar ?? 'contenido';
}

document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const lugar = lugarDe(link);
    let url: URL;
    try {
        url = new URL(link.href, location.href);
    } catch {
        return;
    }

    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
        trackEvent('WhatsApp', { lugar });
    }
    // data-track: evento explícito (p. ej. "Agendar llamada" o "Nova POS"), con data-accion opcional
    const explicit = link.dataset.track;
    if (explicit) {
        trackEvent(explicit, { lugar, ...(link.dataset.accion ? { accion: link.dataset.accion } : {}) });
    } else if (url.origin === location.origin && url.pathname.replace(/\/+$/, '') === '/nova-pos'
        && pagina() !== '/nova-pos') {
        trackEvent('Nova POS', { lugar, accion: 'ver página' });
    }
}, { capture: true });
