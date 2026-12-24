/**
 * Pantalla de carga de ingreso (la primera página que se abre en la sesión y, si todavía no se descargó, la portada).
 *
 * Mientras se muestra precarga lo que se ve primero: fuentes, imágenes de la primera pantalla y el video de la aurora
 * (claro u oscuro, según el tema). Las páginas pueden sumar lo suyo con `hold()`: la portada espera la película
 * completa de los brazos. Así, al entrar, nada queda cargando y las animaciones arrancan sin tirones.
 * - Dura lo que tarde la carga, con un mínimo de 0,9 s. Si algo se demora demasiado se entra igual (4 s, o lo que
 *   pida `hold()`).
 * - Mientras tanto, todas las animaciones GSAP quedan en pausa: arrancan desde el inicio al entrar.
 * - El script en línea de Base.astro decide si se muestra (clase `is-loading`) y tiene un
 *   respaldo de 6 s por si este archivo no llega a cargar. Sin JS no hay pantalla de carga.
 * - Al terminar emite `devline:ready`.
 *
 * Se importa primero desde los demás scripts para pausar GSAP antes de que creen animaciones.
 */
import { gsap } from 'gsap';

const root = document.documentElement;
const MIN = 900;
const MAX = 4000;

interface Task { done: Promise<unknown>; progress?: () => number; weight: number }
const tasks: Task[] = [];
let max = MAX;

/**
 * Suma algo por lo que debe esperar la pantalla de carga. Hay que llamarla al ejecutarse el script de la página.
 * `progress`: avance de 0 a 1; `weight`: cuánto pesa en la barra; `max`: espera máxima en ms.
 */
export function hold(done: Promise<unknown>, options: { progress?: () => number; weight?: number; max?: number } = {}): void {
    tasks.push({ done: done.catch(() => undefined), progress: options.progress, weight: options.weight ?? 1 });
    max = Math.max(max, options.max ?? 0);
}

let enter: () => void = () => undefined;
/** Se cumple cuando la pantalla de carga se abre (o enseguida, si no se muestra). */
export const entered = new Promise<void>((r) => { enter = r; });

/** Video de la aurora de la primera pantalla (hero o cabecera), en el tono del tema actual. */
function auroraVideoUrl(): string | null {
    if (!document.querySelector('[data-hero-motion], .page-hero')) return null;
    try { if (sessionStorage.getItem('devline-aurora') === 'canvas') return null; } catch { /* nada */ }
    if (new URLSearchParams(location.search).get('aurora') === 'canvas') return null;
    const name = root.dataset.theme === 'dark' ? 'aurora-dark' : 'aurora-light';
    const v = document.createElement('video');
    return v.canPlayType('video/webm; codecs="vp9"') ? `/assets/video/${name}.webm` : `/assets/video/${name}.mp4`;
}

function start(): void {
    const loader = document.querySelector<HTMLElement>('.loader');
    const bar = loader?.querySelector<HTMLElement>('.loader__bar i');
    const pct = loader?.querySelector<HTMLElement>('.loader__pct');
    root.dataset.loader = ''; // este archivo sí cargó: ya no hace falta el respaldo de 6 s
    gsap.globalTimeline.pause();
    const t0 = performance.now();

    // Los scripts de la página se ejecutan antes de DOMContentLoaded: ahí ya se sabe todo lo que hay que esperar
    const begin = () => {
        if (document.fonts?.ready) hold(document.fonts.ready);
        document.querySelectorAll<HTMLImageElement>('img[src]').forEach((img) => {
            const r = img.getBoundingClientRect();
            if (r.width && r.top < window.innerHeight && r.bottom > 0) hold(img.complete ? Promise.resolve() : img.decode());
        });
        const video = auroraVideoUrl();
        if (video) hold(fetch(video).then((r) => r.blob()));

        const finished = new Set<Task>();
        tasks.forEach((t) => void t.done.then(() => finished.add(t)));
        const total = tasks.reduce((sum, t) => sum + t.weight, 0);

        // La barra y el número siguen el avance real, suavizados
        let shown = 0;
        let end = 0;
        const step = (now: number) => {
            const real = tasks.reduce((sum, t) => sum + t.weight * (finished.has(t) ? 1 : 0.95 * Math.min(1, t.progress?.() ?? 0)), 0) / total;
            const all = finished.size === tasks.length || now - t0 > max;
            const target = all && now - t0 > MIN ? 100 : Math.min(99, real * 100);
            shown = Math.max(shown, Math.min(target, shown + Math.max(0.6, (target - shown) * 0.16)));
            if (bar) bar.style.transform = `scaleX(${(shown / 100).toFixed(3)})`;
            if (pct) pct.textContent = String(Math.floor(shown)).padStart(2, '0');
            if (shown >= 100 && !end) end = now;
            if (end && now - end > 180) finish();
            else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    let begun = false;
    const once = () => { if (!begun) { begun = true; begin(); } };
    if (document.readyState === 'complete') once();
    document.addEventListener('DOMContentLoaded', once);
    window.addEventListener('load', once);

    function finish(): void {
        loader?.classList.add('is-done');
        try {
            sessionStorage.setItem('devline-loaded', '1');
            if (location.pathname === '/') sessionStorage.setItem('devline-home', '1');
        } catch { /* nada */ }
        // La página aparece mientras la cortina sube
        setTimeout(() => {
            root.classList.remove('is-loading');
            gsap.globalTimeline.resume();
            window.dispatchEvent(new Event('devline:ready'));
        }, 350);
        setTimeout(() => loader?.remove(), 1200);
    }
}

if (root.classList.contains('is-loading')) start();
else {
    document.querySelector('.loader')?.remove();
    enter();
}

// Si entró por el respaldo de 6 s, que las animaciones no queden en pausa
window.addEventListener('devline:ready', () => { gsap.globalTimeline.resume(); enter(); });
