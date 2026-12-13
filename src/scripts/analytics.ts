/**
 * Analítica de eventos propios (las visitas las cuenta Cloudflare Web Analytics, que se activa
 * en el panel de Cloudflare Pages → Metrics, sin código).
 *
 * Eventos:
 *   - "WhatsApp"            clic en cualquier enlace a wa.me            { pagina, lugar }
 *   - "Nova POS"            clic hacia /nova-pos o en un botón de Nova POS { pagina, lugar, accion }
 *   - "Agendar llamada"     clic en "Agendar llamada de 20 min"          { pagina, lugar }
 *   - "Formulario enviado"  envío correcto de un formulario             { pagina, tipo }
 *
 * Se envían a Google Analytics 4 (gratis) solo si `site.ga4` tiene un ID de medición: Base.astro
 * carga gtag.js en ese caso. Sin ID no se carga nada y en local los eventos se ven en la consola.
 *
 * `lugar` sale de data-lugar en el enlace o en el bloque que lo contiene (cabecera, pie, flotante, cta...).
 * Un enlace puede contar en dos eventos (p. ej. "Elegir Restaurante" es "Nova POS" y también "WhatsApp").
 */
type Props = Record<string, string>;
type Gtag = (command: 'event', name: string, params: Props) => void;

const pagina = (): string => location.pathname.replace(/\/+$/, '') || '/';

export function trackEvent(name: string, props: Props = {}): void {
    const params = { pagina: pagina(), ...props };
    try {
        const gtag = (window as unknown as { gtag?: Gtag }).gtag;
        if (gtag) gtag('event', name, params);
        else if (import.meta.env.DEV) console.debug('[analítica]', name, params);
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
