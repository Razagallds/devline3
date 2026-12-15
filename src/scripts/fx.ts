/**
 * Efectos de interacción y contenido (todas las páginas), con GSAP.
 *
 * - Auroras boreales: cintas de luz difuminadas con rayos verticales que ondulan detrás de
 *   las secciones (solo se animan mientras están a la vista).
 * - Contadores: los precios suben desde 0 al aparecer.
 * - Tarjetas 3D: proyectos, servicios, planes y beneficios se inclinan hacia el puntero.
 * - Botones magnéticos: se acercan un poco al cursor y vuelven con rebote.
 * - Franja de texto (.marquee): se desliza sola y acelera/cambia de sentido con el scroll.
 * - Ondas al hacer clic: anillos que se expanden desde el punto del clic y, dentro de los
 *   botones, una onda de tinta.
 *
 * Con "reducir movimiento" solo se dejan las auroras quietas y los números finales.
 * Lo interactivo (inclinación, imán) solo con puntero fino (mouse/trackpad).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ================================ Auroras ================================ */

const auroraIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting));
}, { rootMargin: '100px 0px' });

/** Agrega una aurora dentro de `holder`. `variant` cambia la composición entre secciones. */
export function addAurora(holder: HTMLElement, variant = 0): void {
    const a = document.createElement('div');
    a.className = `aurora aurora--${variant % 3}`;
    a.setAttribute('aria-hidden', 'true');
    a.innerHTML = '<i></i><i></i><i></i>';
    holder.prepend(a);
    auroraIO.observe(a);
}

// Fondos oscuros grandes que no pasan por sections.ts: el hero de la portada y el CTA final
document.querySelectorAll<HTMLElement>('.cta, .hero').forEach((el, i) => {
    const holder = document.createElement('div');
    holder.className = 'sky-holder sky-holder--back';
    holder.setAttribute('aria-hidden', 'true');
    el.prepend(holder);
    addAurora(holder, i + 1);
});

/* =============================== Contadores =============================== */

const counterTargets = '.plan__price, .plan__extra strong, .product-band__price strong, .service-card__price strong';

function countUp(el: HTMLElement): void {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Text | null = null;
    while (walker.nextNode()) {
        const t = walker.currentNode as Text;
        if (/\d/.test(t.data)) { node = t; break; }
    }
    if (!node) return;
    const m = node.data.match(/\d[\d,]*(\.\d+)?/);
    if (!m) return;
    const raw = m[0];
    const target = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(target) || target === 0) return;
    const dec = m[1] ? m[1].length - 1 : 0;
    const fmt = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: raw.includes(','),
    });
    const before = node.data.slice(0, m.index);
    const after = node.data.slice((m.index ?? 0) + raw.length);
    const text = node;
    const o = { v: 0 };
    const render = () => { text.data = before + fmt.format(o.v) + after; };
    render();
    ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: () => gsap.to(o, { v: target, duration: 1.4, ease: 'power3.out', onUpdate: render }),
    });
}

if (!reduce) document.querySelectorAll<HTMLElement>(counterTargets).forEach(countUp);

/* ============================== Tarjetas 3D ============================== */

const tiltTargets = '.work-card, .service-card, .plan, .feature, .value';

function tilt(card: HTMLElement): void {
    const max = card.matches('.work-card') ? 4 : card.matches('.plan') ? 4 : 6;
    gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    card.classList.add('is-tilt');
    card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * max * 2);
        rx((0.5 - py) * max * 2);
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
}

/* ============================ Botones magnéticos ============================ */

const magnetTargets = '.btn, .theme-toggle, .wa-float, .service-row__go, .work-card__arrow';

function magnet(el: HTMLElement): void {
    const strength = el.matches('.btn') ? 0.22 : 0.35;
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.classList.add('is-magnetic');
    el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * strength);
        y((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)', overwrite: true });
    });
}

if (fine && !reduce) {
    document.querySelectorAll<HTMLElement>(tiltTargets).forEach(tilt);
    document.querySelectorAll<HTMLElement>(magnetTargets).forEach(magnet);
}

/* ============================= Franja de texto ============================= */

document.querySelectorAll<HTMLElement>('.marquee').forEach((band) => {
    const track = band.querySelector<HTMLElement>('.marquee__track');
    if (!track || reduce) return;
    // Se duplica el contenido para que el bucle no tenga cortes
    track.innerHTML += track.innerHTML;
    let x = 0;
    let dir = -1;
    let boost = 0;
    let live = false;
    new IntersectionObserver(([e]) => { live = !!e?.isIntersecting; }).observe(band);
    ScrollTrigger.create({
        trigger: band, start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
            dir = self.direction === 1 ? -1 : 1;
            boost = Math.min(Math.abs(self.getVelocity()) / 120, 14);
        },
    });
    gsap.ticker.add((_t, dt) => {
        if (!live) return;
        const half = track.scrollWidth / 2;
        if (!half) return;
        x += dir * (0.6 + boost) * (dt / 16.7);
        boost *= 0.92;
        if (x <= -half) x += half; else if (x > 0) x -= half;
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    });
});

/* ============================== Ondas al clic ============================== */

if (!reduce) {
    document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest('input, textarea, select, [contenteditable]')) return;

        // Anillos que se expanden desde el punto del clic
        const wave = document.createElement('span');
        wave.className = 'click-wave';
        wave.setAttribute('aria-hidden', 'true');
        wave.style.left = `${e.clientX}px`;
        wave.style.top = `${e.clientY}px`;
        wave.innerHTML = '<i></i><i></i><i></i>';
        document.body.appendChild(wave);
        gsap.fromTo(wave.children, { scale: 0, opacity: 0.85 }, {
            scale: 1, opacity: 0, duration: 1.1, ease: 'power2.out', stagger: 0.12,
            onComplete: () => wave.remove(),
        });

        // Onda de tinta dentro del botón
        const btn = target?.closest<HTMLElement>('.btn');
        if (btn) {
            const r = btn.getBoundingClientRect();
            const size = Math.hypot(r.width, r.height) * 2;
            const ink = document.createElement('span');
            ink.className = 'btn-ink';
            ink.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
            btn.appendChild(ink);
            gsap.fromTo(ink, { scale: 0, opacity: 0.35 }, {
                scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => ink.remove(),
            });
        }
    }, { passive: true });
}
