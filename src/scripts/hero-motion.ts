/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, el titular sube palabra por
 *    palabra y "software" toma el color de marca.
 * 2. Ambiente (en bucle, solo mientras el hero está a la vista): las estrellas titilan y unas
 *    partículas recorren las órbitas.
 * 3. Brazos: entran desde los lados, forman el plasma y se quedan así, con el plasma girando. Al bajar, el hero
 *    queda fijo (CSS, `.hero-track`) mientras sueltan el neutrón, que baja hasta "Servicios". Ver `film()`.
 *
 * Sin JS o con "reducir movimiento" no corre: el CSS muestra el hero completo (ver main.ts).
 * En pantallas chicas hay menos partículas y el video es más liviano.
 */
import { entered, hold } from './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FILM, orbAt } from './film-config';
import { createPlayer } from './film-player';
import { createNeutron } from './neutron';
import { isScrolling, onScrollIdle } from './scroll-idle';

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector<HTMLElement>('[data-hero-motion]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && !reduce) {
    const small = window.matchMedia('(max-width: 600px)').matches;
    const q = gsap.utils.selector(hero);
    const svg = hero.querySelector<SVGSVGElement>('.hero__orbits');

    const draws = q('.hero__orbits .draw');
    const stars = q('.hero__orbits .star');
    const words = q('.hero__title .w');
    const brand = q('.hero__title em');
    const eyebrow = q('.hero__content > .eyebrow');
    const lead = q('.hero__lead');
    const actions = q('.hero__actions');
    const sides = q('.hero__side');
    const clients = q('.hero__clients');

    // Toma el control: primero fija el estado inicial (gsap.set escribe al instante; from() lo haría
    // un frame tarde y se vería el hero completo un momento), luego el CSS deja de animar el hero.
    gsap.set(draws, { strokeDashoffset: 1 });
    gsap.set(stars, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
    gsap.set([eyebrow, lead, actions, clients], { opacity: 0, y: 14 });
    gsap.set(sides, { opacity: 0 });
    gsap.set(words, { yPercent: 110 });
    gsap.set(brand, { color: () => getComputedStyle(hero).color }); // "software" empieza en tinta
    hero.classList.add('is-gsap', 'is-ready');

    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
        .to(draws, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: 0.08 }, 0)
        .to(stars, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.06 }, 0.55)
        .to(eyebrow, { opacity: 1, y: 0, duration: 0.8 }, 0.1)
        .to(words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09 }, 0.25)
        .to(lead, { opacity: 1, y: 0, duration: 0.9 }, 0.6)
        .to(actions, { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.72)
        .to(clients, { opacity: 1, y: 0, duration: 0.9 }, 1.1)
        .to(sides, { opacity: 1, duration: 1, stagger: 0.1 }, 1.2)
        // Sin color fijo al final: así "software" sigue al acento si se cambia de tema
        .to(brand, { color: () => getComputedStyle(hero).getPropertyValue('--accent').trim(), duration: 0.7, ease: 'power1.out', clearProps: 'color' }, 1.3);

    // ---------- Ambiente ----------
    const ambient = gsap.timeline({ paused: true });
    ambient
        .to(stars, {
            opacity: 0.3, duration: 'random(1.2, 2.4)', ease: 'sine.inOut', yoyo: true, repeat: -1,
            stagger: { each: 0.35, from: 'random' },
        }, 0);

    // Partículas que recorren las órbitas (mismas elipses del SVG)
    if (svg) {
        const NS = 'http://www.w3.org/2000/svg';
        const orbits: [cx: number, cy: number, rx: number, ry: number, rot: number, secs: number, phase: number, r: number][] = small
            ? [[720, 590, 560, 140, -10, 26, 0.1, 3]]
            : [
                [720, 590, 560, 140, -10, 26, 0.1, 3],
                [720, 590, 560, 140, -10, 26, 0.6, 2],
                [710, 610, 520, 118, 8, -34, 0.35, 2.4],
            ];
        orbits.forEach(([cx, cy, rx, ry, rot, secs, phase, r]) => {
            const g = document.createElementNS(NS, 'g');
            g.setAttribute('transform', `rotate(${rot} ${cx} ${cy})`);
            const dot = document.createElementNS(NS, 'circle');
            dot.setAttribute('class', 'particle');
            dot.setAttribute('r', String(r));
            g.appendChild(dot);
            svg.appendChild(g);
            const p = { t: phase };
            const place = () => {
                const a = p.t * Math.PI * 2;
                dot.setAttribute('cx', (cx + rx * Math.cos(a)).toFixed(1));
                dot.setAttribute('cy', (cy + ry * Math.sin(a)).toFixed(1));
            };
            place();
            ambient.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0);
            ambient.to(p, { t: phase + Math.sign(secs), duration: Math.abs(secs), ease: 'none', repeat: -1, onUpdate: place }, 0);
        });
    }

    // El ambiente arranca al terminar la intro y se pausa fuera de pantalla (ahorra batería)
    // y durante el scroll, que ya mueve las manos
    let visible = true;
    const ambience = () => { if (!intro.isActive()) visible && !isScrolling() ? ambient.play() : ambient.pause(); };
    window.addEventListener('scroll', ambience, { passive: true });
    onScrollIdle(ambience);
    intro.eventCallback('onComplete', () => { if (visible) ambient.play(); });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        ambience();
    }).observe(hero);

    film(hero);
} else if (hero) {
    poster(hero);
}

/* ---------------------------- Brazos: avanzan con el scroll ---------------------------- */

/** Imagen fija, según el tema: con "reducir movimiento" o si no se puede dibujar la película. */
function poster(root: HTMLElement): void {
    const img = root.querySelector<HTMLImageElement>('.hero__poster');
    if (!img) return;
    const set = () => { img.src = `${FILM.dir}/poster-${document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'}-1920.webp`; };
    set();
    window.addEventListener('devline:theme', set);
}

/** Velocidad de la animación al cargar, respecto del video: mientras entran los brazos y después. */
const SPEED = [0.64, 1.1] as const;
/** Cuánto se apura si alguien baja antes de que termine de formarse el plasma. */
const HURRY = 4;
/** Segundos que toma, como mínimo, recorrer el tramo fijo: si se baja de golpe, la animación se ve entera. */
const FASTEST = 0.8;

/**
 * Los brazos: la película la descarga, decodifica y dibuja film-engine.ts en un hilo aparte; aquí se decide en qué
 * segundo va. Cuando todo está cargado (la pantalla de carga espera por ellos) entran y forman el plasma solos; ahí
 * esperan, con el plasma en movimiento, y el resto sigue con el scroll.
 */
function film(root: HTMLElement): void {
    const box = root.querySelector<HTMLElement>('.hero__film');
    const track = root.closest<HTMLElement>('.hero-track');
    const canvas = box?.querySelector('canvas');
    if (!box || !track || !canvas) return;

    const isLight = () => document.documentElement.dataset.theme !== 'dark';
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
    const small = saveData || box.offsetWidth * dpr() <= FILM.small;
    const player = createPlayer(canvas, small ? '-m' : '', isLight(), () => { box.classList.add('is-off'); poster(root); });

    // Cuando la esfera queda sola, el neutrón (neutron.ts) toma su lugar: la del video se borra
    const neutron = createNeutron(FILM.dir);
    const index = document.querySelector<HTMLElement>('#servicios .section-head__index');
    const dot = document.createElement('span');
    dot.className = 'neutron-dot';
    dot.setAttribute('aria-hidden', 'true');
    if (neutron) index?.append(dot);

    // La pantalla de carga no se va hasta que esto termine (o pasen 25 s, si la conexión es muy lenta)
    hold(Promise.all([player.ready, neutron?.ready]), { progress: player.progress, weight: 8, max: 25_000 });

    /** Scroll suavizado (px desde el inicio del hero) y segundo de la película. */
    let y = 0;
    let t = 0;
    /** Cargando, animación de inicio, en espera con el plasma girando, o siguiendo al scroll. */
    let phase: 'wait' | 'intro' | 'hold' | 'scroll' = 'wait';
    let pinned = 1; // scroll en el que el hero se suelta
    let landing = 2; // scroll en el que el neutrón aterriza
    let radius = 60;
    const clamp = gsap.utils.clamp(0, 1);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const scrolled = () => Math.min(landing, Math.max(0, -track.getBoundingClientRect().top));

    const measure = () => {
        // En ventanas más bajas que el hero, este se fija cuando ya se ve su parte inferior
        root.style.setProperty('--hero-top', `${Math.min(0, window.innerHeight - root.offsetHeight)}px`);
        pinned = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top;
        const target = index ? dot.getBoundingClientRect().top - top : pinned + window.innerHeight;
        landing = Math.max(pinned + 1, target - window.innerHeight * 0.6);

        // El lienzo calza justo con los píxeles de la pantalla: si no, el navegador lo escala y se ve borroso
        const rect = box.getBoundingClientRect();
        const d = dpr();
        const w = Math.round(rect.width * d);
        const h = Math.round(rect.width * FILM.ratio * d);
        const el = player.canvas();
        el.style.width = `${w / d}px`;
        el.style.height = `${h / d}px`;
        el.style.left = `${Math.round(rect.left * d) / d - rect.left}px`;
        el.style.top = `${Math.round((rect.top - top) * d) / d - (rect.top - top)}px`;
        player.size(w, h);
        radius = rect.width * FILM.radius;
        neutron?.size(radius);
        wake();
    };

    /** Segundo de la película según el scroll. En el tramo fijo, el final es para la caída, que si no pasa muy rápido. */
    const timeAt = (at: number): number => {
        const p = at / pinned;
        return p < 0.78 ? mix(FILM.hold, 6.15, p / 0.78)
            : p < 1 ? mix(6.15, FILM.unpin, (p - 0.78) / 0.22)
                : mix(FILM.unpin, FILM.end, clamp((at - pinned) / (window.innerHeight * 0.35)));
    };

    const place = () => {
        if (!neutron) return;
        const done = y >= landing - 1;
        dot.classList.toggle('is-on', done);
        const alpha = clamp((t - FILM.handoff) / 0.12);
        if (alpha <= 0 || done) { neutron.hide(); return; }
        const vh = window.innerHeight;
        const rect = box.getBoundingClientRect();
        const orbTop = (sec: number) => rect.top + rect.height * orbAt(sec);
        if (y < pinned) {
            // Sigue exactamente a la esfera del video, que ya se desprendió
            neutron.move(rect.left + rect.width / 2, orbTop(t), radius, clamp((t - 6.5) / 0.2) * 0.5, alpha);
            return;
        }
        // Baja con la página, se achica y termina junto al número de la sección
        const f = (y - pinned) / (landing - pinned);
        const end = dot.getBoundingClientRect();
        const near = smooth(clamp((f - 0.4) / 0.6));
        const from = orbTop(FILM.unpin) - root.getBoundingClientRect().top + Math.min(0, vh - root.offsetHeight); // donde estaba al soltarse la página
        neutron.move(
            mix(window.innerWidth / 2, end.left + end.width / 2, near),
            mix(mix(from, vh * 0.8, smooth(clamp(f / 0.4))), end.top + end.height / 2, smooth(clamp((f - 0.6) / 0.4))),
            mix(mix(radius, radius * 0.62, smooth(clamp(f / 0.4))), end.width / 2, near), mix(0.5 + 0.5 * clamp(f / 0.2), 0.25, near), 1,
        );
    };

    // Si el equipo no alcanza a dibujar a buen ritmo, el neutrón baja su resolución
    let slowTicks = 0;
    let awake = false;
    const tick = (_time: number, ms: number) => {
        slowTicks = ms > 27 && ms < 200 ? slowTicks + 1 : Math.max(0, slowTicks - 0.5);
        if (slowTicks > 18) { neutron?.lite(); slowTicks = -Infinity; }
        // Un tirón de la página frena la animación un instante, pero no le hace saltar cuadros
        const dt = Math.min(ms, 34) / 1000;
        const target = scrolled();
        let step = (target - y) * (1 - Math.exp(-dt / 0.1));
        const visible = target < pinned + window.innerHeight * 0.5;
        if (Math.min(y, target) < pinned && visible) {
            const most = (pinned * dt) / FASTEST;
            step = Math.min(most, Math.max(-most, step));
        }
        y = Math.abs(target - y) < 0.3 ? target : y + step;

        if (phase === 'intro') {
            const hurry = target > 0;
            // Espera a que se dibuje lo anterior: en un equipo lento va más despacio, pero no salta. Con apuro, sí puede
            if (hurry || t - player.shown() < (t < 1 ? 0.045 : 0.1)) {
                t += dt * mix(SPEED[0], SPEED[1], smooth(clamp((t - 0.7) / 0.4))) * (hurry ? HURRY : 1);
            }
            if (t >= FILM.hold || !visible) {
                t = FILM.hold;
                phase = 'hold';
            }
            player.seek(t);
            if (phase === 'hold') player.idle();
        }
        if (phase === 'hold' && y > 0) phase = 'scroll';
        if (phase === 'scroll') {
            t = timeAt(y);
            player.seek(t);
            if (y === 0) {
                phase = 'hold';
                player.idle();
            }
        }
        place();
        if (y === target && phase !== 'intro') { gsap.ticker.remove(tick); awake = false; }
    };
    const wake = () => {
        if (awake) return;
        awake = true;
        slowTicks = Math.min(slowTicks, 0);
        gsap.ticker.add(tick);
    };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('devline:theme', () => player.theme(isLight()));
    ScrollTrigger.addEventListener('refresh', measure);
    measure();

    // Entran cuando la película está lista y la pantalla de carga ya se abrió
    void Promise.all([player.ready, entered]).then(([ok]) => {
        if (!ok) return;
        window.setTimeout(() => {
            y = scrolled(); // si la página se abre más abajo, no hay entrada que mostrar
            phase = y > 0 ? 'scroll' : 'intro';
            wake();
        }, 250);
    });
}
