/**
 * Aurora boreal (canvas de baja resolución escalado por CSS).
 *
 * Se dibujan 2–3 cortinas de luz: cada columna es un rayo vertical que nace en una base
 * ondulante y se desvanece hacia arriba (verde abajo, violeta arriba), con brillo variable
 * por rayo. El canvas mide ~200 px de ancho y el navegador lo agranda con suavizado, lo
 * que da el difuminado gratis (sin filtros CSS).
 *
 * Dónde: hero de la portada, cabeceras de las páginas internas, banda de Nova POS y CTA final.
 * En modo claro, el hero y las cabeceras usan una versión pastel (aurora-light); la versión en
 * vivo (canvas) solo existe para fondo oscuro.
 *
 * Dos modos (prueba A/B):
 * - "video" (por defecto): un bucle de 24 s pre-renderizado con este mismo dibujo
 *   (public/assets/video/aurora.webm|mp4, ~100–150 KB). Lo decodifica el hardware de video,
 *   así que casi no usa CPU. Se descarga al acercarse a la sección y se pausa fuera de vista.
 * - "canvas": se dibuja en vivo (lo de abajo). Se elige con `?aurora=canvas` (y `?aurora=video`
 *   para volver); la elección se recuerda en la sesión.
 * Corre a ~20 fps, solo mientras se ve y se congela durante el scroll; con "reducir movimiento" queda un cuadro fijo.
 */

interface Curtain { base: number; amp: number; f1: number; f2: number; s1: number; s2: number; h: number; sprite: HTMLCanvasElement; phase: number }
interface Aurora { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; curtains: Curtain[]; visible: boolean }

import { isScrolling, onScrollIdle } from './scroll-idle';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 240;
const H = 135;
const list: Aurora[] = [];
let raf = 0;
let lastDraw = 0;

/** Tira vertical de 1 px con el degradado de la cortina (abajo brillante, arriba tenue). */
function sprite(bottom: string, mid: string, top: string): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = 1; c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 64, 0, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.08, bottom);
    grad.addColorStop(0.35, mid);
    grad.addColorStop(1, top);
    g.fillStyle = grad;
    g.fillRect(0, 0, 1, 64);
    return c;
}

function curtains(variant: number): Curtain[] {
    const green = sprite('rgba(120,255,190,.95)', 'rgba(47,216,164,.45)', 'rgba(47,216,164,0)');
    const teal = sprite('rgba(90,235,220,.8)', 'rgba(79,107,255,.35)', 'rgba(167,123,255,0)');
    const violet = sprite('rgba(120,255,190,.7)', 'rgba(167,123,255,.4)', 'rgba(167,123,255,0)');
    const v = variant % 3;
    return [
        { base: [0.62, 0.7, 0.55][v]!, amp: 12, f1: 0.03, f2: 0.09, s1: 0.22, s2: 0.31, h: 84, sprite: green, phase: 0 },
        { base: [0.5, 0.48, 0.66][v]!, amp: 8, f1: 0.05, f2: 0.12, s1: -0.17, s2: 0.26, h: 66, sprite: violet, phase: 2.1 },
        { base: [0.78, 0.6, 0.42][v]!, amp: 6, f1: 0.028, f2: 0.07, s1: 0.13, s2: -0.21, h: 52, sprite: teal, phase: 4.2 },
    ];
}

function draw(a: Aurora, t: number): void {
    const { ctx } = a;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const c of a.curtains) {
        for (let x = 0; x < W; x++) {
            const y = H * c.base
                + Math.sin(x * c.f1 + t * c.s1 + c.phase) * c.amp
                + Math.sin(x * c.f2 - t * c.s2) * c.amp * 0.45;
            // Rayos: brillo que cambia por columna y se desplaza despacio
            const ray = Math.min(1, Math.max(0, 0.55
                + 0.25 * Math.sin(x * 0.61 + t * 0.35 + c.phase)
                + 0.2 * Math.sin(x * 1.73 - t * 0.5 + c.phase * 2)
                + 0.15 * Math.sin(x * 0.23 + Math.sin(t * 0.3 + x * 0.05) * 2)));
            const band = 0.5 + 0.5 * Math.sin(x * 0.03 - t * 0.25 + c.phase); // zonas más intensas que viajan
            const alpha = Math.max(0, ray * (0.25 + 0.75 * band));
            if (alpha < 0.03) continue;
            const h = c.h * (0.65 + 0.35 * ray);
            ctx.globalAlpha = alpha;
            ctx.drawImage(c.sprite, x, y - h, 1.2, h + 6);
        }
    }
    ctx.globalAlpha = 1;
}

function frame(now: number): void {
    if (isScrolling()) { raf = 0; return; } // se reanuda con onScrollIdle
    raf = requestAnimationFrame(frame);
    if (now - lastDraw < 50) return; // ~20 fps // ~30 fps es de sobra para algo tan lento
    lastDraw = now;
    let any = false;
    for (const a of list) {
        if (!a.visible || !a.canvas.offsetWidth) continue;
        any = true;
        draw(a, now / 1000);
    }
    if (!any) { cancelAnimationFrame(raf); raf = 0; }
}

function kick(): void {
    if (!reduce && !raf && !document.hidden && !isScrolling() && list.some((a) => a.visible)) raf = requestAnimationFrame(frame);
}

const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        const a = list.find((x) => x.canvas === e.target);
        if (a) a.visible = e.isIntersecting;
    });
    kick();
});

onScrollIdle(() => kick());
document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else kick();
});
// El hero solo la muestra en modo oscuro: al cambiar de tema puede volver a hacer falta
window.addEventListener('devline:theme', () => kick());

type Mode = 'video' | 'canvas';
function pickMode(): Mode {
    let m: string | null = new URLSearchParams(location.search).get('aurora');
    try {
        if (m === 'video' || m === 'canvas') sessionStorage.setItem('devline-aurora', m);
        else m = sessionStorage.getItem('devline-aurora');
    } catch { /* sin almacenamiento: queda el valor de la URL o el predeterminado */ }
    return m === 'canvas' ? 'canvas' : 'video';
}
const mode = pickMode();
document.documentElement.dataset.aurora = mode;

/* ------------------------------ Modo video ------------------------------ */

type Tone = 'dark' | 'light';
const themeTone = (): Tone => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
/**
 * Archivos: las bandas noche usan "aurora" (fondo negro, se mezcla con screen). El hero y las
 * cabeceras usan versiones ya mezcladas con el color exacto del papel ("aurora-light" y
 * "aurora-dark"): no necesitan mix-blend-mode, que dentro de secciones transparentes y aisladas
 * no tiene fondo con qué mezclarse (se veía un rectángulo más claro u oscuro).
 */
const file = (v: HTMLVideoElement, tone: Tone) => (v.dataset.themed ? `aurora-${tone}` : 'aurora');

/** Pone las fuentes del tono indicado y, si ya estaba corriendo, conserva el punto del bucle. */
function setSource(v: HTMLVideoElement, tone: Tone): void {
    const at = v.dataset.loaded ? v.currentTime : Number(v.dataset.offset) || 0;
    const wasPlaying = !v.paused;
    v.dataset.loaded = tone;
    v.innerHTML = `<source src="/assets/video/${file(v, tone)}.webm" type="video/webm"><source src="/assets/video/${file(v, tone)}.mp4" type="video/mp4">`;
    v.load();
    v.addEventListener('loadedmetadata', () => {
        // Cada sección arranca en otro punto del bucle para que no se vean iguales
        v.currentTime = at % (v.duration || 24);
        if (wasPlaying && !reduce) v.play().catch(() => {});
    }, { once: true });
}

function toneOf(v: HTMLVideoElement): Tone {
    return v.dataset.themed ? themeTone() : 'dark';
}

function paint(v: HTMLVideoElement): void {
    const tone = toneOf(v);
    v.classList.toggle('aurora--light', tone === 'light');
    v.poster = `/assets/img/${file(v, tone)}-poster.jpg`;
}

const videoIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) {
            if (!v.dataset.loaded) setSource(v, toneOf(v));
            if (!reduce && v.offsetWidth) v.play().catch(() => { /* sin autoplay: queda el póster */ });
        } else {
            v.pause();
        }
    });
}, { rootMargin: '300px 0px' });

function addVideo(holder: HTMLElement, variant: number, themed: boolean): void {
    const v = document.createElement('video');
    v.className = `aurora aurora--video${variant % 2 ? ' aurora--flip' : ''}`;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'none';
    v.dataset.offset = String(variant * 7.5);
    if (themed) v.dataset.themed = '1';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    paint(v);
    holder.prepend(v);
    videoIO.observe(v);
}

// Las auroras que siguen el tema (hero y cabeceras) cambian a la versión clara u oscura
window.addEventListener('devline:theme', () => {
    document.querySelectorAll<HTMLVideoElement>('video.aurora[data-themed]').forEach((v) => {
        paint(v);
        if (v.dataset.loaded && v.dataset.loaded !== toneOf(v)) setSource(v, toneOf(v));
    });
});

/**
 * Agrega una aurora dentro de `holder` (posicionado, del tamaño de la sección).
 * `themed`: usa la versión clara en modo claro (para fondos que cambian con el tema);
 * si no, siempre la oscura (bandas noche).
 */
export function addAurora(holder: HTMLElement, variant = 0, themed = false): void {
    if (mode === 'video') { addVideo(holder, variant, themed); return; }
    const canvas = document.createElement('canvas');
    canvas.className = `aurora${themed ? ' aurora--themed' : ''}`;
    canvas.width = W; canvas.height = H;
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    holder.prepend(canvas);
    const a: Aurora = { canvas, ctx, curtains: curtains(variant), visible: false };
    list.push(a);
    draw(a, variant * 7);
    io.observe(canvas);
}
