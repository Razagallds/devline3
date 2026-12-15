/**
 * Movimiento de las secciones (todas las páginas), con GSAP + ScrollTrigger.
 *
 * 1. Aparición al hacer scroll: toma el control de [data-reveal] (que sin JS o con
 *    "reducir movimiento" sigue con el fundido de CSS de main.ts) y anima según el contenido:
 *    - títulos: suben palabra por palabra detrás de una máscara;
 *    - capturas (.frame, teléfonos): se descubren con una cortina y un zoom suave, y luego
 *      tienen un parallax leve mientras se hace scroll;
 *    - listas (servicios, preguntas, tecnologías, checks): aparecen en cascada.
 * 2. Cielo de fondo (más la red animada de constellations.ts, también en .page-hero): cada sección recibe órbitas, constelaciones y estrellas (como el hero)
 *    que se dibujan al entrar, titilan, tienen una partícula en órbita y se desplazan con el
 *    scroll. El bucle solo corre mientras la sección está a la vista.
 *
 * Todo es decorativo (aria-hidden) y no cambia el contenido ni el orden de lectura.
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { addConstellations } from './constellations';
import { addAurora } from './aurora';
import './fx';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 700px)').matches;
// Mismo criterio que process.ts: ahí "Cómo trabajamos" se anima fijado con el scroll
const processPinned = window.matchMedia('(min-width: 1100px) and (min-height: 720px)').matches;

/* =============================== Cielo de fondo =============================== */

const NS = 'http://www.w3.org/2000/svg';
const star = (x: number, y: number, s = 1) =>
    `<path class="sky__star" d="M${x} ${y - 8 * s}c.2 5.4 2.9 8.1 8.3 8.3-5.4.2-8.1 2.9-8.3 8.3-.2-5.4-2.9-8.1-8.3-8.3 5.4-.2 8.1-2.9 8.3-8.3Z"/>`;
const dot = (x: number, y: number, r = 2) => `<circle class="sky__dot" cx="${x}" cy="${y}" r="${r}"/>`;
const line = (pts: [number, number][]) =>
    `<polyline class="sky__line" pathLength="1" points="${pts.map((p) => p.join(',')).join(' ')}"/>${pts.map(([x, y]) => dot(x, y, 2.2)).join('')}`;

/** Órbita: [cx, cy, rx, ry, giro]. La primera de cada cielo lleva la partícula. */
type Orbit = [number, number, number, number, number];
interface Sky { orbits: Orbit[]; extra: string }

// Tres composiciones que se alternan entre secciones (viewBox 1440 x 800)
const SKIES: Sky[] = [
    {   // arriba a la derecha + constelación
        orbits: [[1190, 170, 360, 96, -12], [1230, 200, 250, 62, 9]],
        extra: line([[980, 470], [1060, 420], [1150, 446], [1210, 380], [1300, 400]])
            + star(1340, 90) + star(860, 150, 0.7) + dot(1400, 560) + dot(760, 60, 1.6),
    },
    {   // abajo a la izquierda
        orbits: [[250, 640, 380, 104, 10], [200, 610, 260, 70, -8]],
        extra: line([[90, 250], [170, 300], [150, 380], [250, 420], [330, 360]])
            + star(70, 720) + star(520, 740, 0.7) + dot(40, 150) + dot(620, 600, 1.6),
    },
    {   // franja amplia, muy tenue
        orbits: [[720, 760, 760, 150, -4], [760, 790, 600, 110, 5]],
        extra: line([[1180, 120], [1250, 170], [1330, 140], [1380, 210]])
            + star(120, 110) + star(1320, 520, 0.8) + dot(300, 210) + dot(1100, 300, 1.6),
    },
];

function buildSky(i: number, night: boolean): SVGSVGElement {
    const sky = SKIES[i % SKIES.length]!;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', `sky${night ? ' sky--night' : ''}`);
    svg.setAttribute('viewBox', '0 0 1440 800');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const orbits = sky.orbits
        .map(([cx, cy, rx, ry, rot], k) =>
            `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse class="sky__orbit${k ? ' sky__orbit--soft' : ''}" pathLength="1" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>${
                k === 0 ? `<circle class="sky__particle" r="2.6" cx="${cx + rx}" cy="${cy}"/>` : ''}</g>`)
        .join('');
    svg.innerHTML = orbits + sky.extra;
    return svg;
}

function animateSky(section: HTMLElement, svg: SVGSVGElement, i: number): void {
    const q = gsap.utils.selector(svg);
    const draws = q('.sky__orbit, .sky__line');
    const stars = q('.sky__star, .sky__dot');
    const particle = svg.querySelector<SVGCircleElement>('.sky__particle');
    const [cx, cy, rx, ry] = SKIES[i % SKIES.length]!.orbits[0]!;

    gsap.set(draws, { strokeDashoffset: 1 });
    gsap.set(stars, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
    if (particle) gsap.set(particle, { opacity: 0 });

    // Se dibuja una vez al entrar
    const intro = gsap.timeline({ paused: true })
        .to(draws, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.15 })
        .to(stars, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.05 }, 0.6)
        .to(particle, { opacity: 1, duration: 0.8 }, 1.2);

    // Bucle: estrellas que titilan y partícula en órbita
    const loop = gsap.timeline({ paused: true });
    loop.to(stars, {
        opacity: 0.35, duration: 'random(1.4, 2.8)', ease: 'sine.inOut', yoyo: true, repeat: -1,
        stagger: { each: 0.3, from: 'random' },
    }, 0);
    if (particle && !small) {
        const p = { t: 0 };
        const dir = i % 2 ? -1 : 1;
        loop.to(p, {
            t: dir, duration: 28 + (i % 3) * 6, ease: 'none', repeat: -1,
            onUpdate: () => {
                const a = p.t * Math.PI * 2;
                particle.setAttribute('cx', (cx + rx * Math.cos(a)).toFixed(1));
                particle.setAttribute('cy', (cy + ry * Math.sin(a)).toFixed(1));
            },
        }, 0);
    }

    ScrollTrigger.create({
        trigger: section,
        start: 'top 80%',
        end: 'bottom top',
        onEnter: () => { intro.play(); loop.play(); },
        onEnterBack: () => loop.play(),
        onLeave: () => loop.pause(),
        onLeaveBack: () => loop.pause(),
    });

    // Parallax: el cielo se mueve más lento que el contenido
    gsap.fromTo(svg, { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
    });
}

const skySections = gsap.utils.toArray<HTMLElement>('main .section, main .product-band')
    .filter((s) => !s.matches('.tour, [data-no-sky]'));
skySections.forEach((section, i) => {
    const holder = document.createElement('div');
    holder.className = 'sky-holder';
    holder.setAttribute('aria-hidden', 'true');
    const svg = buildSky(i, section.matches('.product-band'));
    holder.appendChild(svg);
    section.prepend(holder);
    if (section.matches('.product-band')) addAurora(holder, i);
    addConstellations(holder, section.matches('.product-band'));
    if (!reduce) animateSky(section, svg, i);
});

// Cabecera de las páginas internas: misma red de constelaciones detrás del título
document.querySelectorAll<HTMLElement>('.page-hero').forEach((hero) => {
    const holder = document.createElement('div');
    holder.className = 'sky-holder';
    holder.setAttribute('aria-hidden', 'true');
    hero.prepend(holder);
    addAurora(holder, 1, true);
    addConstellations(holder);
});

/* =============================== Aparición al hacer scroll =============================== */

if (!reduce) {
    root.classList.add('motion-gsap');

    /** Envuelve cada palabra en una máscara (respeta <em>, <a>, etc.). Devuelve las palabras. */
    const splitWords = (el: HTMLElement): HTMLElement[] => {
        if (el.dataset.split) return [...el.querySelectorAll<HTMLElement>('.mw__in')];
        el.dataset.split = '1';
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        while (walker.nextNode()) texts.push(walker.currentNode as Text);
        texts.forEach((node) => {
            const parts = (node.textContent ?? '').split(/(\s+)/);
            if (parts.every((p) => !p.trim())) return;
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
                if (!part) return;
                if (!part.trim()) { frag.append(part); return; }
                const mask = document.createElement('span');
                mask.className = 'mw';
                const inner = document.createElement('span');
                inner.className = 'mw__in';
                inner.textContent = part;
                mask.append(inner);
                frag.append(mask);
            });
            node.replaceWith(frag);
        });
        return [...el.querySelectorAll<HTMLElement>('.mw__in')];
    };

    const onEnter = (el: Element, tl: gsap.core.Timeline, start = 'top 86%') =>
        ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tl.play() });

    // Capturas con parallax: quedan un poco ampliadas para que al moverse no se vea el borde
    const PARALLAX_SCALE = 1.08;
    const hasParallax = (img: Element) => !small && !!img.closest('.frame') && !img.closest('[data-tour], .hero');

    const TITLES = '.section-head__title, .page-hero__title, .product-band__title, .cta__title, h2';
    const MEDIA = '.frame, .phone-row, .demo__media video, .demo__media img';
    const LISTS = '.check-list li, .stack__list li';

    const items = gsap.utils.toArray<HTMLElement>('[data-reveal]').filter(
        (el) => !(processPinned && el.closest('[data-process]') && el.matches('.step')),
    );

    // Filas sueltas (servicios, preguntas, pasos, tarjetas pequeñas): en tandas, con cascada
    const rows = items.filter((el) => el.matches('li, details, .step, .plan, .faq__item') && !el.querySelector(MEDIA));
    const blocks = items.filter((el) => !rows.includes(el));

    gsap.set(rows, { opacity: 0, y: 36 });
    ScrollTrigger.batch(rows, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, overwrite: true }),
    });

    blocks.forEach((el) => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
        const title = el.matches(TITLES) ? el : el.querySelector<HTMLElement>(TITLES);
        const media = el.matches(MEDIA) ? [el] : [...el.querySelectorAll<HTMLElement>(MEDIA)];
        const list = [...el.querySelectorAll<HTMLElement>(LISTS)];
        const others = [...el.children].filter(
            (c) => c !== title && !(title && c.contains(title)) && !media.some((m) => c === m || c.contains(m)),
        ) as HTMLElement[];

        if (title) {
            const words = splitWords(title);
            gsap.set(words, { yPercent: 115 });
            tl.to(words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.045 }, 0);
        }
        if (media.length) {
            media.forEach((m, k) => {
                const img = m.querySelector('img, video') ?? (m.matches('img, video') ? m : null);
                gsap.set(m, { clipPath: 'inset(100% 0% 0% 0%)' });
                tl.to(m, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.1 + k * 0.12);
                if (img) {
                    const end = hasParallax(img) ? PARALLAX_SCALE : 1;
                    gsap.set(img, { scale: end + 0.16 });
                    tl.to(img, { scale: end, duration: 1.6, ease: 'expo.out' }, 0.2 + k * 0.12);
                }
            });
        }
        // El resto del bloque (textos, botones); las listas se animan aparte, ítem por ítem
        const rest = others.filter((o) => !list.some((li) => o.contains(li)));
        if (rest.length && (title || media.length || list.length)) {
            gsap.set(rest, { opacity: 0, y: 24 });
            tl.to(rest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, title ? 0.25 : 0.1);
        }
        if (list.length) {
            gsap.set(list, { opacity: 0, x: -14 });
            tl.to(list, { opacity: 1, x: 0, duration: 0.6, stagger: 0.05 }, 0.35);
        }
        if (!title && !media.length && !list.length) {
            // Bloque simple: sube y aparece
            gsap.set(el, { opacity: 0, y: 40 });
            tl.to(el, { opacity: 1, y: 0, duration: 1 }, 0);
        }
        onEnter(el, tl);
    });

    // Parallax suave de las capturas mientras se hace scroll (solo escritorio)
    if (!small) {
        gsap.utils.toArray<HTMLElement>('main .frame img').forEach((img) => {
            if (!hasParallax(img)) return;
            if (!gsap.getProperty(img, 'scale') || gsap.getProperty(img, 'scale') === 1) gsap.set(img, { scale: PARALLAX_SCALE });
            gsap.fromTo(img, { yPercent: -3.5 }, {
                yPercent: 3.5, ease: 'none',
                scrollTrigger: { trigger: img.closest('.frame') ?? img, start: 'top bottom', end: 'bottom top', scrub: true },
            });
        });
    }

    // Las fuentes o imágenes que terminan de cargar cambian las alturas: recalcular
    window.addEventListener('load', () => ScrollTrigger.refresh());
}
