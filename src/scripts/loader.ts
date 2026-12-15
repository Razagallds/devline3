/**
 * Pantalla de carga de ingreso (solo la primera página que se abre en la sesión).
 *
 * Mientras se muestra precarga lo que se ve primero: fuentes, imágenes de la primera
 * pantalla y el video de la aurora (clara u oscura, según el tema). Así, al entrar, el hero arranca completo y sin tirones.
 * - Dura entre 0,9 s y 4 s (si algo tarda más, se entra igual).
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
    gsap.globalTimeline.pause();

    // Tareas a precargar
    const tasks: Promise<unknown>[] = [];
    if (document.fonts?.ready) tasks.push(document.fonts.ready);
    document.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
        const r = img.getBoundingClientRect();
        if (r.width && r.top < window.innerHeight && r.bottom > 0) {
            tasks.push(img.complete ? Promise.resolve() : img.decode().catch(() => undefined));
        }
    });
    const video = auroraVideoUrl();
    if (video) tasks.push(fetch(video).then((r) => r.blob()).catch(() => undefined));

    // Progreso: la barra se suaviza con una transición CSS y el número cuenta hacia el valor
    let done = 0;
    let shown = 0;
    let target = 0;
    let counting = 0;
    const total = Math.max(tasks.length, 1);
    const count = () => {
        shown += Math.max(1, (target - shown) * 0.18);
        if (shown >= target) shown = target;
        if (pct) pct.textContent = String(Math.round(shown)).padStart(2, '0');
        counting = shown < target ? requestAnimationFrame(count) : 0;
    };
    const setProgress = (to: number) => {
        target = Math.max(target, to);
        if (bar) bar.style.transform = `scaleX(${target / 100})`;
        if (!counting) counting = requestAnimationFrame(count);
    };
    tasks.forEach((t) => t.then(() => { done++; setProgress((done / total) * 92); }));

    const t0 = performance.now();
    const timeout = new Promise((r) => setTimeout(r, MAX));
    Promise.race([Promise.all(tasks), timeout]).then(() => {
        const wait = Math.max(0, MIN - (performance.now() - t0));
        setTimeout(() => { setProgress(100); setTimeout(finish, 450); }, wait);
    });

    function finish(): void {
        if (!root.classList.contains('is-loading')) return; // ya entró por el respaldo de 6 s
        loader?.classList.add('is-done');
        try { sessionStorage.setItem('devline-loaded', '1'); } catch { /* nada */ }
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
else document.querySelector('.loader')?.remove();

// Si entró por el respaldo de 6 s, que las animaciones no queden en pausa
window.addEventListener('devline:ready', () => gsap.globalTimeline.resume());
