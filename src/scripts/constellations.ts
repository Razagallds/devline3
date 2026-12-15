/**
 * Constelaciones animadas de fondo (canvas).
 *
 * Cada sección recibe una red de estrellas que derivan despacio, titilan y se unen con
 * líneas cuando quedan cerca, formando y deshaciendo constelaciones. En escritorio el
 * puntero también se une a las estrellas cercanas y las atrae un poco.
 *
 * - Un solo requestAnimationFrame (~30 fps) para todas las redes, congelado durante el scroll; solo dibuja las que están a la
 *   vista (IntersectionObserver) y con la pestaña visible.
 * - Los colores salen de los tokens del tema (--ink, --accent) y se actualizan con
 *   `devline:theme`. Las bandas oscuras (.product-band) usan siempre tonos claros.
 * - Con "reducir movimiento" o en pantallas chicas se dibuja un único cuadro fijo.
 */

interface Star { x: number; y: number; vx: number; vy: number; r: number; tw: number; bright: boolean }
interface Net {
    host: HTMLElement;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    night: boolean;
    w: number; h: number; dpr: number;
    stars: Star[];
    visible: boolean;
    pointer: { x: number; y: number; on: boolean };
}

import { isScrolling, onScrollIdle } from './scroll-idle';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
// En pantallas chicas la red se dibuja una vez y queda fija (ahorra batería y CPU)
const still = reduce || window.matchMedia('(max-width: 700px)').matches;
const nets: Net[] = [];
let raf = 0;
let last = 0;
let ink = '11,15,26';
let accent = '79,107,255';

/** Convierte un color CSS (hex o rgb) a "r,g,b" usando el propio navegador. */
function rgb(value: string): string {
    const probe = document.createElement('span');
    probe.style.color = value;
    probe.style.display = 'none';
    document.body.appendChild(probe);
    const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g);
    probe.remove();
    return m ? m.slice(0, 3).join(',') : '128,128,128';
}

function readColors(): void {
    const cs = getComputedStyle(document.documentElement);
    ink = rgb(cs.getPropertyValue('--ink').trim() || '#0b0f1a');
    accent = rgb(cs.getPropertyValue('--accent').trim() || '#4f6bff');
}

const linkDist = (n: Net) => Math.min(150, Math.max(96, n.w / 11));

function seed(n: Net): void {
    const count = Math.round(Math.min(42, Math.max(14, (n.w * n.h) / (n.w < 700 ? 34000 : 28000))));
    n.stars = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const v = 4 + Math.random() * 9; // px por segundo
        const bright = Math.random() < 0.12;
        return {
            x: Math.random() * n.w, y: Math.random() * n.h,
            vx: Math.cos(a) * v, vy: Math.sin(a) * v,
            r: bright ? 1.8 + Math.random() * 0.8 : 0.7 + Math.random() * 1.1,
            tw: Math.random() * Math.PI * 2, bright,
        };
    });
}

function resize(n: Net): void {
    const rect = n.host.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (w === n.w && h === n.h && dpr === n.dpr) return;
    const first = n.stars.length === 0;
    // Reubica proporcionalmente para que la red no "salte" al cambiar el tamaño
    if (!first) n.stars.forEach((s) => { s.x *= w / n.w; s.y *= h / n.h; });
    n.w = w; n.h = h; n.dpr = dpr;
    n.canvas.width = Math.round(w * dpr);
    n.canvas.height = Math.round(h * dpr);
    if (first || Math.abs(n.stars.length - (w * h) / 28000) > 20) seed(n);
    if (still) draw(n, 0, 0);
}

function step(n: Net, dt: number): void {
    const { w, h, pointer } = n;
    for (const s of n.stars) {
        if (pointer.on) {
            const dx = pointer.x - s.x, dy = pointer.y - s.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 180 * 180 && d2 > 400) {
                const f = 14 / Math.sqrt(d2);
                s.x += dx * f * dt; s.y += dy * f * dt;
            }
        }
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.tw += dt * (s.bright ? 1.6 : 1.1);
        // Al salir por un borde reaparece por el opuesto
        if (s.x < -20) s.x = w + 20; else if (s.x > w + 20) s.x = -20;
        if (s.y < -20) s.y = h + 20; else if (s.y > h + 20) s.y = -20;
    }
}

// Las líneas y estrellas se agrupan en pocos niveles de opacidad: así cada cuadro son
// unas 10 pasadas de dibujo en vez de una por línea.
const LEVELS = 4;
const buckets: number[][] = Array.from({ length: LEVELS * 2 }, () => []);

function draw(n: Net, _t: number, _dt: number): void {
    const { ctx, stars, dpr, night, pointer } = n;
    const base = night ? '243,243,240' : ink;
    const glow = night ? '150,168,255' : accent;
    const max = linkDist(n);
    const max2 = max * max;
    const lineA = night ? 0.22 : document.documentElement.dataset.theme === 'dark' ? 0.2 : 0.22;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, n.w, n.h);
    ctx.lineWidth = 0.7;

    // Líneas de constelación entre estrellas cercanas (agrupadas por opacidad y color)
    buckets.forEach((bk) => { bk.length = 0; });
    for (let i = 0; i < stars.length; i++) {
        const a = stars[i]!;
        for (let j = i + 1; j < stars.length; j++) {
            const b = stars[j]!;
            const dx = a.x - b.x, dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > max2) continue;
            const k = 1 - Math.sqrt(d2) / max;
            const lvl = Math.min(LEVELS - 1, Math.floor(k * LEVELS));
            buckets[(a.bright || b.bright ? LEVELS : 0) + lvl]!.push(a.x, a.y, b.x, b.y);
        }
    }
    buckets.forEach((bk, idx) => {
        if (!bk.length) return;
        const strong = idx >= LEVELS;
        const k = ((idx % LEVELS) + 0.5) / LEVELS;
        ctx.strokeStyle = `rgba(${strong ? glow : base},${(k * lineA * (strong ? 1.5 : 1)).toFixed(3)})`;
        ctx.beginPath();
        for (let q = 0; q < bk.length; q += 4) { ctx.moveTo(bk[q]!, bk[q + 1]!); ctx.lineTo(bk[q + 2]!, bk[q + 3]!); }
        ctx.stroke();
    });

    // Enlaces con el puntero
    if (pointer.on) {
        const pr = 180;
        ctx.strokeStyle = `rgba(${glow},.28)`;
        ctx.beginPath();
        for (const s of stars) {
            const dx = s.x - pointer.x, dy = s.y - pointer.y;
            if (dx * dx + dy * dy > pr * pr) continue;
            ctx.moveTo(s.x, s.y); ctx.lineTo(pointer.x, pointer.y);
        }
        ctx.stroke();
    }

    // Estrellas: halos y núcleos de las brillantes, y el resto en dos niveles de titileo
    ctx.fillStyle = `rgba(${glow},.14)`;
    ctx.beginPath();
    for (const s of stars) if (s.bright) { ctx.moveTo(s.x + s.r * 3.2, s.y); ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2); }
    ctx.fill();
    ctx.fillStyle = `rgba(${glow},.9)`;
    ctx.beginPath();
    for (const s of stars) if (s.bright) { ctx.moveTo(s.x + s.r, s.y); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); }
    ctx.fill();
    for (const hi of [false, true]) {
        ctx.fillStyle = `rgba(${base},${hi ? (night ? 0.62 : 0.5) : (night ? 0.3 : 0.22)})`;
        ctx.beginPath();
        for (const s of stars) {
            if (s.bright || (Math.sin(s.tw) > 0) !== hi) continue;
            ctx.moveTo(s.x + s.r, s.y); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        }
        ctx.fill();
    }
}

function frame(now: number): void {
    // ~25 fps: el movimiento es lento y así cuesta menos de la mitad
    if (isScrolling()) { raf = 0; last = 0; return; } // se reanuda con onScrollIdle
    if (last && now - last < 40) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.08, last ? (now - last) / 1000 : 0.033);
    last = now;
    let any = false;
    for (const n of nets) {
        if (!n.visible) continue;
        any = true;
        step(n, dt);
        draw(n, now, dt);
    }
    raf = any ? requestAnimationFrame(frame) : 0;
    if (!any) last = 0;
}

function kick(): void {
    if (!still && !raf && !document.hidden && !isScrolling() && nets.some((n) => n.visible)) raf = requestAnimationFrame(frame);
}

const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        const n = nets.find((x) => x.host === e.target);
        if (n) n.visible = e.isIntersecting;
    });
    kick();
}, { rootMargin: '80px 0px' });

const ro = new ResizeObserver((entries) => {
    entries.forEach((e) => {
        const n = nets.find((x) => x.host === e.target);
        if (n) resize(n);
    });
});

onScrollIdle(() => kick());
document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; last = 0; } else kick();
});
window.addEventListener('devline:theme', () => {
    readColors();
    if (still) nets.forEach((n) => draw(n, 0, 0));
});

/** Agrega una red de constelaciones dentro de `holder` (posicionado y del tamaño de la sección). */
export function addConstellations(holder: HTMLElement, night = false): void {
    if (!nets.length) readColors();
    const canvas = document.createElement('canvas');
    canvas.className = 'sky-net';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    holder.appendChild(canvas);
    const n: Net = {
        host: holder, canvas, ctx, night, w: 0, h: 0, dpr: 0, stars: [], visible: false,
        pointer: { x: 0, y: 0, on: false },
    };
    nets.push(n);
    resize(n);
    io.observe(holder);
    ro.observe(holder);

    if (fine && !reduce) {
        const section = holder.parentElement ?? holder;
        section.addEventListener('pointermove', (e) => {
            const r = holder.getBoundingClientRect();
            n.pointer.x = e.clientX - r.left; n.pointer.y = e.clientY - r.top; n.pointer.on = true;
        }, { passive: true });
        section.addEventListener('pointerleave', () => { n.pointer.on = false; }, { passive: true });
    }
}
