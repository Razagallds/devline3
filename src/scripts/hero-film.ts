/**
 * Hero de la portada: la película avanza con el scroll (GSAP + ScrollTrigger).
 *
 * El video original se exportó a fotogramas WebP (tools/build-film.sh) que se dibujan en un
 * <canvas>. Es más fluido que mover `currentTime` de un video, sobre todo en celulares.
 * - La sección mide varias pantallas y su contenido queda fijo con `position: sticky` (CSS, `.hero`):
 *   al llegar al último fotograma se suelta y sigue la siguiente sección.
 * - Se descargan primero fotogramas salteados y luego los intermedios: si alguien baja rápido,
 *   se muestra el más cercano ya cargado.
 * - El texto entra con una intro corta y se desvanece al empezar a bajar.
 *
 * Con "reducir movimiento", sin JS o en pantallas muy bajas queda la imagen inicial, sin sección fija.
 * La condición debe coincidir con la de app.css (`.hero`, sección "película").
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FILM = '/assets/img/hero/film';
const SETS = { d: { count: 120, w: 1440, h: 810 }, m: { count: 80, w: 960, h: 540 } } as const;

const hero = document.querySelector<HTMLElement>('[data-hero-film]');
const canvas = hero?.querySelector('canvas');
const ctx = canvas?.getContext('2d', { alpha: false });

if (hero && canvas && ctx) {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (min-height: 561px)', () => {
        const q = gsap.utils.selector(hero);
        const stop = film(hero, canvas, ctx);

        // ---------- Intro del texto ----------
        const words = q('.hero__title .w');
        const rest = q('.hero__content > .eyebrow, .hero__lead, .hero__actions');
        // gsap.set escribe al instante; luego el CSS deja de animar el hero
        gsap.set(words, { yPercent: 110 });
        gsap.set(rest, { opacity: 0, y: 14 });
        gsap.set(q('.hero__side, .hero__hint'), { opacity: 0 });
        hero.classList.add('is-gsap', 'is-ready');
        gsap.timeline({ defaults: { ease: 'power3.out' } })
            .fromTo(q('.hero__film'), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power1.out' }, 0)
            .to(words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09 }, 0.2)
            .to(rest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, clearProps: 'transform,opacity' }, 0.4)
            .to(q('.hero__side, .hero__hint'), { opacity: 1, duration: 1, stagger: 0.1 }, 1);

        return () => { stop(); hero.classList.remove('is-gsap'); };
    });
}

function film(root: HTMLElement, cv: HTMLCanvasElement, c: CanvasRenderingContext2D): () => void {
    const portrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const set = portrait || saveData ? 'm' : 'd';
    const { count, w, h } = SETS[set];
    cv.width = w;
    cv.height = h;

    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    const state = { frame: 0 };
    let drawn = -1;
    let stopped = false;

    /** Dibuja el fotograma pedido o, si no llegó todavía, el más cercano. */
    const draw = () => {
        const want = Math.round(state.frame);
        for (let d = 0; d < count; d++) {
            const i = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
            if (i < 0) continue;
            if (i !== drawn) {
                c.drawImage(frames[i]!, 0, 0, w, h);
                drawn = i;
                cv.classList.add('is-on');
            }
            return;
        }
    };

    // Orden de descarga: 0, 16, 32… luego los intermedios. Con ahorro de datos, uno de cada 4.
    const order: number[] = [];
    for (let step = 16; step >= (saveData ? 4 : 1); step /= 2) {
        for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
    }
    const next = async (): Promise<void> => {
        while (order.length && !stopped) {
            const i = order.shift()!;
            const img = new Image();
            img.src = `${FILM}/${set}/${String(i).padStart(3, '0')}.webp`;
            try {
                await img.decode();
                frames[i] = img;
                draw();
            } catch { /* falta un fotograma: se usa el vecino */ }
        }
    };
    for (let i = 0; i < 6; i++) void next();

    // ---------- Scroll ----------
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
    });
    tl.to(state, { frame: count - 1, duration: 1, onUpdate: draw }, 0)
        .to(q('.hero__hint-wrap'), { autoAlpha: 0, duration: 0.06 }, 0)
        // autoAlpha también oculta los botones al teclado y al puntero cuando ya no se ven
        .to(q('.hero__text'), { autoAlpha: 0, y: -70, duration: 0.2, ease: 'power1.in' }, 0.06);
    // En vertical la película está abajo, bajo el texto: al irse este, sube al centro
    if (portrait) tl.to(q('.hero__film'), { y: () => -root.querySelector<HTMLElement>('.hero__pin')!.offsetHeight * 0.2, duration: 0.3, ease: 'power1.inOut' }, 0.1);

    return () => { stopped = true; };
}

/* ---------- Cabecera: colores de noche mientras está sobre el hero ---------- */
const header = document.querySelector<HTMLElement>('[data-header]');
if (hero && header) {
    ScrollTrigger.create({
        trigger: hero, start: 'top top', end: () => `bottom ${header.offsetHeight / 2}px`,
        onUpdate: (self) => header.classList.toggle('is-night', self.progress < 1),
        onRefresh: (self) => header.classList.toggle('is-night', self.progress < 1),
        onLeave: () => header.classList.remove('is-night'),
        onEnterBack: () => header.classList.add('is-night'),
    });
}
