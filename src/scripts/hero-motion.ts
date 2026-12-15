/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, los brazos llegan desde los lados, el titular sube
 *    palabra por palabra y, cuando los dedos casi se tocan, la chispa se enciende con un pulso
 *    de luz y "software" toma el color de marca.
 * 2. Ambiente (en bucle, solo mientras el hero está a la vista): los brazos "respiran" acercándose,
 *    las estrellas titilan y unas partículas recorren las órbitas.
 *
 * Sin JS o con "reducir movimiento" no corre: el CSS muestra el hero completo (ver main.ts).
 * En pantallas chicas el recorrido es más corto y hay menos partículas.
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';

const hero = document.querySelector<HTMLElement>('[data-hero-motion]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && !reduce) {
    const small = window.matchMedia('(max-width: 600px)').matches;
    const q = gsap.utils.selector(hero);
    const svg = hero.querySelector<SVGSVGElement>('.hero__orbits');

    const draws = q('.hero__orbits .draw');
    const stars = q('.hero__orbits .star');
    const robot = q('.hero__arm--robot');
    const human = q('.hero__arm--human');
    const spark = q('.hero__spark');
    const pulse = q('.hero__pulse');
    const words = q('.hero__title .w');
    const brand = q('.hero__title em');
    const eyebrow = q('.hero__content > .eyebrow');
    const lead = q('.hero__lead');
    const actions = q('.hero__actions');
    const sides = q('.hero__side');
    const clients = q('.hero__clients');
    const travel = small ? 70 : Math.min(window.innerWidth * 0.2, 300);

    // Toma el control: primero fija el estado inicial (gsap.set escribe al instante; from() lo haría
    // un frame tarde y se vería el hero completo un momento), luego el CSS deja de animar el hero.
    gsap.set(draws, { strokeDashoffset: 1 });
    gsap.set(stars, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
    gsap.set([eyebrow, lead, actions, clients], { opacity: 0, y: 14 });
    gsap.set(sides, { opacity: 0 });
    gsap.set(words, { yPercent: 110 });
    gsap.set(robot, { x: -travel, opacity: 0 });
    gsap.set(human, { x: travel, opacity: 0 });
    // xPercent/yPercent: GSAP reemplaza el translate(-50%, -50%) del CSS que centra la chispa y el pulso
    gsap.set([spark, pulse], { xPercent: -50, yPercent: -50 });
    gsap.set(spark, { scale: 0, opacity: 0 });
    gsap.set(brand, { color: () => getComputedStyle(hero).color }); // "software" empieza en tinta
    hero.classList.add('is-gsap', 'is-ready');

    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
        .to(draws, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: 0.08 }, 0)
        .to(stars, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.06 }, 0.55)
        .to(eyebrow, { opacity: 1, y: 0, duration: 0.8 }, 0.1)
        .to(words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09 }, 0.25)
        .to(robot, { x: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.3)
        .to(human, { x: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 0.3)
        .to(lead, { opacity: 1, y: 0, duration: 0.9 }, 0.6)
        .to(actions, { opacity: 1, y: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.72)
        .to(clients, { opacity: 1, y: 0, duration: 0.9 }, 1.1)
        .to(sides, { opacity: 1, duration: 1, stagger: 0.1 }, 1.2)
        // Los dedos llegan: la chispa se enciende, sale un pulso y "software" se ilumina
        .to(spark, { scale: 1.55, opacity: 1, duration: 0.35, ease: 'power2.out' }, 1.25)
        .to(spark, { scale: 1, duration: 1, ease: 'elastic.out(1, 0.45)' }, '>')
        .fromTo(pulse, { scale: 0.3, opacity: 0.9 }, { scale: 3.4, opacity: 0, duration: 1.2, ease: 'power2.out', immediateRender: false }, 1.3)
        // Sin color fijo al final: así "software" sigue al acento si se cambia de tema
        .to(brand, { color: () => getComputedStyle(spark[0].parentElement!).getPropertyValue('--accent').trim(), duration: 0.7, ease: 'power1.out', clearProps: 'color' }, 1.3);

    // ---------- Ambiente ----------
    const ambient = gsap.timeline({ paused: true });
    // Los brazos se acercan y se alejan unos píxeles, al ritmo de la chispa (3.6 s)
    ambient
        .to(robot, { x: small ? 3 : 7, y: -3, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0)
        .to(human, { x: small ? -3 : -7, y: 3, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0)
        .to(spark, { scale: 1.16, opacity: 0.82, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0)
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
    let visible = true;
    intro.eventCallback('onComplete', () => { if (visible) ambient.play(); });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!intro.isActive()) visible ? ambient.play() : ambient.pause();
    }).observe(hero);
}
