/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, los brazos entran desde los lados, el titular sube palabra por
 *    palabra y "software" toma el color de marca.
 * 2. Ambiente (en bucle, solo mientras el hero está a la vista): las estrellas titilan y unas
 *    partículas recorren las órbitas.
 * 3. Scroll: el hero queda fijo (CSS, `.hero-track`) y las manos avanzan con el scroll: se acercan,
 *    forman la energía y sueltan el neutrón, que baja hasta "Servicios". Ver `film()`.
 *
 * Sin JS o con "reducir movimiento" no corre: el CSS muestra el hero completo (ver main.ts).
 * En pantallas chicas hay menos partículas y los fotogramas son más livianos.
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createNeutron } from './neutron';
import { createFrames, type Frames } from './film-frames';
import { isScrolling, onScrollIdle } from './scroll-idle';

gsap.registerPlugin(ScrollTrigger);

/** Video de los brazos (tools/build-film.py). Va aquí arriba porque `film()` se llama al cargar. */
const FILM = {
    dir: '/assets/img/hero/film3',
    d: { count: 107, fps: 15, w: 1440, h: 608 },
    m: { count: 54, fps: 7.5, w: 960, h: 404 },
    /** Hasta aquí (s) los brazos entran solos al cargar; desde aquí manda el scroll. */
    enter: 0.85,
    /** La esfera queda sola: el neutrón (neutron.ts) toma su lugar. */
    handoff: 6.2,
    /** La página se suelta: la esfera ya va cayendo. */
    unpin: 6.7,
    /** Caída de la esfera en el video: [segundo, altura del centro (0–1)]. Siempre en x = 0,5. */
    orb: [[0, 0.649], [6.55, 0.649], [6.7, 0.713], [6.83, 0.84], [6.97, 1]],
    /** Radio de la esfera suelta, en anchos del video. */
    radius: 0.0583,
} as const;

const hero = document.querySelector<HTMLElement>('[data-hero-motion]');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && !reduce) {
    const small = window.matchMedia('(max-width: 600px)').matches;
    const q = gsap.utils.selector(hero);
    const svg = hero.querySelector<SVGSVGElement>('.hero__orbits');

    const draws = q('.hero__orbits .draw');
    const stars = q('.hero__orbits .star');
    const stage = q('.hero__stage');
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
    gsap.set(stage, { opacity: 0, y: 40 });
    gsap.set(brand, { color: () => getComputedStyle(hero).color }); // "software" empieza en tinta
    hero.classList.add('is-gsap', 'is-ready');

    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
        .to(draws, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: 0.08 }, 0)
        .to(stars, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.06 }, 0.55)
        .to(eyebrow, { opacity: 1, y: 0, duration: 0.8 }, 0.1)
        .to(words, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.09 }, 0.25)
        .to(stage, { opacity: 1, y: 0, duration: 1.6, ease: 'expo.out' }, 0.3)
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
}

/* ---------------------------- Manos: avanzan con el scroll ---------------------------- */

/**
 * Cada fotograma (tools/build-film.py) trae el color arriba y el recorte abajo; un shader los junta, así los
 * brazos se ven sobre el papel, las órbitas y la aurora. Hay un juego por tema. Sin WebGL queda la imagen fija.
 */
function film(root: HTMLElement): void {
    const box = root.querySelector<HTMLElement>('.hero__film');
    const track = root.closest<HTMLElement>('.hero-track');
    const canvas = box?.querySelector('canvas');
    if (!box || !track || !canvas) return;

    // En ventanas más bajas que el hero, este se fija cuando ya se ve su parte inferior
    const fit = () => root.style.setProperty('--hero-top', `${Math.min(0, window.innerHeight - root.offsetHeight)}px`);

    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const set = saveData || window.matchMedia('(max-width: 700px)').matches ? 'm' : 'd';
    const { count, fps, w, h } = FILM[set];
    const paint = painter(canvas, w, h);
    if (!paint) return;
    box.classList.add('is-film'); // oculta la imagen fija
    canvas.addEventListener('webglcontextlost', () => { box.classList.remove('is-film', 'is-on'); stopped = true; });

    /** Scroll suavizado (px desde el inicio del hero). */
    const state = { y: 0, enter: 0 };
    let drawn = '';
    let lastAt = 0;
    let lite = false;
    let stopped = false;
    let moving = false;

    // ---------- Recorrido ----------
    // Mientras el hero está fijo corre el video hasta `unpin`; el resto sigue al bajar la página.
    // Cuando la esfera queda sola, el neutrón (neutron.ts) toma su lugar: la del video se borra.
    const neutron = createNeutron(FILM.dir);
    const index = document.querySelector<HTMLElement>('#servicios .section-head__index');
    const dot = document.createElement('span');
    dot.className = 'neutron-dot';
    dot.setAttribute('aria-hidden', 'true');
    if (neutron) index?.append(dot);

    let pinned = 1; // scroll en el que el hero se suelta
    let landing = 2; // scroll en el que el neutrón aterriza
    let radius = 60;
    const clamp = gsap.utils.clamp(0, 1);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const measure = () => {
        fit();
        pinned = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top;
        const target = index ? dot.getBoundingClientRect().top - top : pinned + window.innerHeight;
        landing = Math.max(pinned + 1, target - window.innerHeight * 0.6);
        radius = box.offsetWidth * FILM.radius;
        neutron?.size(radius);
        drawn = '';
    };

    /** Altura de la esfera del video en el segundo `t`. */
    const orbAt = (t: number): number => {
        const k = FILM.orb.findIndex((o) => o[0] > t);
        if (k < 0) return FILM.orb.at(-1)![1];
        const [a, b] = [FILM.orb[k - 1]!, FILM.orb[k]!];
        return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
    };

    /** Segundo del video según el avance fijo: el último tramo es para la caída, que si no pasa muy rápido. */
    const pinnedTime = (p: number) => (p < 0.86 ? mix(FILM.enter, 6.1, p / 0.86) : mix(6.1, FILM.unpin, (p - 0.86) / 0.14)) - FILM.enter * (1 - state.enter);

    const draw = (settled = false) => {
        if (stopped) return;
        const light = document.documentElement.dataset.theme !== 'dark';
        const vh = window.innerHeight;
        const t = state.y < pinned
            ? pinnedTime(state.y / pinned)
            : mix(FILM.unpin, count / fps, clamp((state.y - pinned) / (vh * 0.35)));
        // Entre dos fotogramas se funden ambos, así el avance lento no va a saltos. Si va rápido o
        // ya se detuvo, uno solo: menos trabajo y sin contornos dobles.
        const frames = framesFor(light);
        const at = Math.min(count - 1, Math.max(0, t * fps));
        const speed = Math.abs(at - lastAt);
        lastAt = at;
        frames.focus(at);
        const slow = !settled && !lite && speed < 1.2;
        const lo = Math.floor(at);
        const x = slow ? smooth(clamp((at - lo - 0.2) / 0.6)) : 0;
        const pair = x > 0.02 && x < 0.98 && frames.has(lo) && frames.has(lo + 1);
        const a = pair ? lo : frames.nearest(Math.round(at));
        if (a >= 0) {
            const hole = neutron && (pair ? at : a) / fps >= FILM.handoff + 0.12;
            const key = `${a}|${pair ? x.toFixed(2) : ''}|${light}|${hole}`;
            if (key !== drawn) {
                paint(a, frames.get(a)!, pair ? a + 1 : a, frames.get(pair ? a + 1 : a)!, pair ? x : 0, orbAt((pair ? at : a) / fps), hole ? FILM.radius * 2 : 0, light);
                drawn = key;
                box.classList.add('is-on');
            }
        }

        // ---------- Neutrón ----------
        if (!neutron) return;
        const done = state.y >= landing - 1;
        dot.classList.toggle('is-on', done);
        const alpha = clamp((t - FILM.handoff) / 0.12);
        if (alpha <= 0 || done) { neutron.hide(); return; }
        const film = box.getBoundingClientRect();
        const orbTop = (sec: number) => film.top + film.height * orbAt(sec);
        if (state.y < pinned) {
            // Sigue exactamente a la esfera del video, que ya se desprendió
            neutron.move(film.left + film.width / 2, orbTop(t), radius, clamp((t - 6.5) / 0.2) * 0.5, alpha);
        } else {
            // Baja con la página, se achica y termina junto al número de la sección
            const f = (state.y - pinned) / (landing - pinned);
            const end = dot.getBoundingClientRect();
            const near = smooth(clamp((f - 0.4) / 0.6));
            const from = orbTop(FILM.unpin) - root.getBoundingClientRect().top + Math.min(0, vh - root.offsetHeight); // donde estaba al soltarse la página
            neutron.move(
                mix(window.innerWidth / 2, end.left + end.width / 2, near),
                mix(mix(from, vh * 0.8, smooth(clamp(f / 0.4))), end.top + end.height / 2, smooth(clamp((f - 0.6) / 0.4))),
                mix(mix(radius, radius * 0.62, smooth(clamp(f / 0.4))), end.width / 2, near), mix(0.5 + 0.5 * clamp(f / 0.2), 0.25, near), 1,
            );
        }
    };
    window.addEventListener('devline:theme', () => draw(true));

    /** Fotogramas del tema; los del otro solo se descargan si se cambia de tema. */
    const sets = new Map<boolean, Frames>();
    const framesFor = (light: boolean): Frames => {
        let f = sets.get(light);
        if (!f) {
            const dir = `${FILM.dir}/${light ? 'light' : 'dark'}${set === 'm' ? '-m' : ''}`;
            f = createFrames(count, (i) => `${dir}/${String(i).padStart(3, '0')}.webp`, saveData ? 4 : 1, () => draw(!moving));
            sets.set(light, f);
        }
        return f;
    };

    // Si el equipo no alcanza a dibujar a buen ritmo, se baja la resolución (no se nota en movimiento)
    let full = true;
    const sharp = (on: boolean) => {
        if (on === full) return;
        full = on;
        paint.resize(on ? w : Math.round(w * 0.6), on ? h : Math.round(h * 0.6));
        drawn = ''; // cambiar el tamaño borra el lienzo
    };
    let slowTicks = 0;
    let settle = 0;
    const onMove = () => {
        const ms = gsap.ticker.deltaRatio(60) * 16.7;
        if (!lite && [...sets.values()].every((f) => f.ready()) && ms < 200) {
            slowTicks = ms > 27 ? slowTicks + 1 : Math.max(0, slowTicks - 0.5);
            if (slowTicks > 18) {
                lite = true;
                neutron?.lite();
            }
        }
        moving = true;
        if (lite) sharp(false);
        draw();
        clearTimeout(settle);
        settle = window.setTimeout(() => { moving = false; sharp(true); draw(true); }, 120); // al detenerse queda un solo fotograma, nítido
    };

    measure();
    draw();
    // Los brazos entran con la intro (GSAP está en pausa mientras se ve la pantalla de carga)
    gsap.to(state, { enter: 1, duration: 1.7, delay: 0.35, ease: 'power2.out', onUpdate: () => draw(), onComplete: () => draw(true) });
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.to(state, {
        y: () => landing, ease: 'none', onUpdate: onMove,
        scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${landing}`, scrub: 0.45, invalidateOnRefresh: true },
    });
}

interface Painter {
    /**
     * Fotogramas `ia` e `ib` (índice e imagen) fundidos según `x`. `hole`: radio que se borra alrededor de
     * la esfera, que está a la altura `cy` (en anchos y altos del lienzo).
     */
    (ia: number, a: ImageBitmap, ib: number, b: ImageBitmap, x: number, cy: number, hole: number, light: boolean): void;
    resize(w: number, h: number): void;
}

/** Prepara WebGL y devuelve la función que pinta un fotograma con su transparencia. */
function painter(canvas: HTMLCanvasElement, w: number, h: number): Painter | null {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    const shader = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `
        attribute vec2 p; varying vec2 uv;
        void main() { uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`));
    // El video oscuro va sobre negro y el claro sobre blanco: al restar ese fondo queda el color ya
    // multiplicado por su transparencia, que es lo que espera el lienzo.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec2 uv; uniform sampler2D ta, tb;
        uniform float x, light, cy, hole, ratio;
        vec4 frame(sampler2D t) {
            float v = clamp(uv.y, .002, .998) * .5;
            float al = smoothstep(.02, .98, texture2D(t, vec2(uv.x, v + .5)).r);
            return vec4(clamp(texture2D(t, vec2(uv.x, v)).rgb - light * (1. - al), 0., al), al);
        }
        void main() {
            vec4 c = frame(ta);
            if (x > 0.) c = mix(c, frame(tb), x);
            c *= 1. - smoothstep(.95, 1., uv.y);
            if (hole > 0.) c *= smoothstep(hole * .8, hole, length((uv - vec2(.5, cy)) * vec2(1., ratio)));
            gl_FragColor = c;
        }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    // Dos texturas: los fotogramas pares van en una y los impares en la otra, así al avanzar solo se sube uno
    const textures = [0, 1].map((unit) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
            gl.texParameteri(gl.TEXTURE_2D, k, v);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        return t;
    });
    const held = [-1, -1];
    let lastLight: boolean | null = null;
    const upload = (i: number, img: ImageBitmap): number => {
        const unit = i % 2;
        if (held[unit] !== i) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, textures[unit]!);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img);
            held[unit] = i;
        }
        return unit;
    };
    const at = (name: string) => gl.getUniformLocation(prog, name);
    const u = { ta: at('ta'), tb: at('tb'), x: at('x'), light: at('light'), cy: at('cy'), hole: at('hole') };
    gl.uniform1f(at('ratio'), h / w);
    const resize = (cw: number, ch: number) => {
        canvas.width = cw;
        canvas.height = ch;
        gl.viewport(0, 0, cw, ch);
    };
    resize(w, h);
    const paint: Painter = (ia, a, ib, b, x, cy, hole, light) => {
        if (light !== lastLight) { held.fill(-1); lastLight = light; } // mismo número, otra imagen
        const ua = upload(ia, a);
        const ub = ib === ia ? ua : upload(ib, b);
        gl.uniform1i(u.ta, ua);
        gl.uniform1i(u.tb, ub);
        gl.uniform1f(u.x, x);
        gl.uniform1f(u.light, light ? 1 : 0);
        gl.uniform1f(u.cy, cy);
        gl.uniform1f(u.hole, hole);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    paint.resize = resize;
    return paint;
}
