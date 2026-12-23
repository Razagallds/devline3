/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, aparecen las manos, el titular sube palabra por
 *    palabra y "software" toma el color de marca.
 * 2. Ambiente (en bucle, solo mientras el hero está a la vista): las estrellas titilan y unas
 *    partículas recorren las órbitas.
 * 3. Scroll: el hero queda fijo (CSS, `.hero-track`) y las manos avanzan con el scroll: se acercan,
 *    encienden la energía y sueltan el neutrón, que baja hasta "Servicios". Ver `film()`.
 *
 * Sin JS o con "reducir movimiento" no corre: el CSS muestra el hero completo (ver main.ts).
 * En pantallas chicas hay menos partículas y los fotogramas son más livianos.
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createNeutron } from './neutron';

gsap.registerPlugin(ScrollTrigger);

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
    let visible = true;
    intro.eventCallback('onComplete', () => { if (visible) ambient.play(); });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!intro.isActive()) visible ? ambient.play() : ambient.pause();
    }).observe(hero);

    film(hero);
}

/* ---------------------------- Manos: avanzan con el scroll ---------------------------- */

/**
 * Los fotogramas (tools/build-film.py) son opacos, con fondo negro. Un shader convierte el brillo
 * en transparencia, así las manos se ven sobre el papel, las órbitas y la aurora en los dos temas
 * con un solo juego de imágenes. Sin WebGL queda la imagen inicial.
 */
function film(root: HTMLElement): void {
    const SETS = { d: { count: 120, w: 1440, h: 810 }, m: { count: 60, w: 960, h: 540 } } as const;
    const box = root.querySelector<HTMLElement>('.hero__film');
    const track = root.closest<HTMLElement>('.hero-track');
    const canvas = box?.querySelector('canvas');
    if (!box || !track || !canvas) return;

    // En ventanas más bajas que el hero, este se fija cuando ya se ve su parte inferior
    const fit = () => root.style.setProperty('--hero-top', `${Math.min(0, window.innerHeight - root.offsetHeight)}px`);

    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const set = saveData || window.matchMedia('(max-width: 700px)').matches ? 'm' : 'd';
    const { count, w, h } = SETS[set];
    canvas.width = w;
    canvas.height = h;
    const paint = painter(canvas);
    if (!paint) return;
    canvas.addEventListener('webglcontextlost', () => { box.classList.remove('is-on'); stopped = true; });

    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    /** Scroll suavizado (px desde el inicio del hero). */
    const state = { y: 0 };
    let drawn = '';
    let stopped = false;

    /** Fotograma pedido (0–1 del video) o, si no llegó todavía, el más cercano. */
    const nearest = (at: number): number => {
        const want = Math.round(at * (count - 1));
        for (let d = 0; d < count; d++) {
            if (frames[want - d]) return want - d;
            if (frames[want + d]) return want + d;
        }
        return -1;
    };

    // ---------- Recorrido ----------
    // Hasta RELEASE corre el video completo. Después las manos se separan (el comienzo del video, al
    // revés), la esfera del video se borra y en su lugar baja el neutrón.
    const RELEASE = 0.74;
    const OPEN = 46 / 119; // fotograma con la misma postura que el último: desde ahí se abren
    const CROSS = 0.16; // tramo en el que se funde el final del video con ese fotograma
    const neutron = createNeutron();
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
        radius = box.offsetWidth * 0.0425;
        neutron?.size(radius);
    };

    const draw = () => {
        if (stopped) return;
        const light = document.documentElement.dataset.theme !== 'dark';
        const p = state.y / pinned;
        const q = clamp((p - RELEASE) / (1 - RELEASE)); // 0–1: las manos sueltan el neutrón
        const letGo = neutron ? q : 0;
        const a = nearest(letGo < CROSS ? clamp(p / RELEASE) : OPEN * (1 - smooth(clamp((letGo - 0.2) / 0.7))));
        const b = nearest(OPEN);
        const fade = letGo < CROSS ? smooth(letGo / CROSS) : 0;
        if (a >= 0) {
            const hole = letGo > 0 ? mix(0.052, 0.012, smooth(letGo)) * clamp(letGo / 0.06) : 0;
            // Modo claro: radio que se ve como luz (nada al inicio, la esfera, y toda la explosión)
            const t = a / (count - 1);
            const lit = letGo > 0 ? 0.048 * (1 - smooth(clamp((letGo - CROSS) / 0.3))) : 0.048 * smooth(clamp((t - 0.02) / 0.1)) + 0.066 * smooth(clamp((t - 0.42) / 0.07)) * (1 - smooth(clamp((t - 0.58) / 0.13)));
            const key = `${a}|${b}|${fade.toFixed(2)}|${hole.toFixed(4)}|${light}`;
            if (key !== drawn) {
                paint(frames[a]!, frames[b]!, fade, hole, lit, light);
                drawn = key;
                box.classList.add('is-on');
            }
        }

        // ---------- Neutrón ----------
        if (!neutron) return;
        const done = state.y >= landing - 1;
        dot.classList.toggle('is-on', done);
        if (q <= 0 || done) { neutron.hide(); return; }
        const film = box.getBoundingClientRect();
        const vh = window.innerHeight;
        const low = vh * 0.8;
        const x0 = film.left + film.width / 2;
        if (state.y < pinned) {
            // Se desprende: baja cada vez más rápido
            const from = film.top + film.height * 0.6;
            const f = clamp((q - 0.18) / 0.82) ** 2;
            neutron.move(x0, mix(from, Math.max(low, from), f), radius * mix(1, 0.8, f), f, clamp(q / 0.06));
        } else {
            // Baja con la página y termina junto al número de la sección
            const f = (state.y - pinned) / (landing - pinned);
            const end = dot.getBoundingClientRect();
            const near = smooth(clamp((f - 0.45) / 0.55));
            const y0 = Math.max(low, vh * 0.8);
            neutron.move(
                mix(window.innerWidth / 2, end.left + end.width / 2, near),
                mix(y0, end.top + end.height / 2, smooth(clamp((f - 0.6) / 0.4))),
                mix(radius * 0.8, end.width / 2, near), mix(1, 0.25, near), 1,
            );
        }
    };
    window.addEventListener('devline:theme', draw);

    // Descarga: 0, 16, 32… y luego los intermedios, para que siempre haya uno cercano.
    // Con ahorro de datos, solo uno de cada 4.
    const order: number[] = [];
    for (let step = 16; step >= (saveData ? 4 : 1); step /= 2) {
        for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
    }
    const next = async (): Promise<void> => {
        while (order.length && !stopped) {
            const i = order.shift()!;
            const img = new Image();
            img.src = `/assets/img/hero/film/${set}/${String(i).padStart(3, '0')}.webp`;
            try {
                await img.decode();
                frames[i] = img;
                draw();
            } catch { /* falta un fotograma: se usa el vecino */ }
        }
    };
    for (let i = 0; i < 6; i++) void next();

    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.to(state, {
        y: () => landing, ease: 'none', onUpdate: draw,
        scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${landing}`, scrub: 0.5, invalidateOnRefresh: true },
    });
}

/**
 * Prepara WebGL y devuelve la función que pinta un fotograma sin su fondo negro: `b` se funde sobre
 * `a` según `fade`, y `hole` borra la esfera del centro (radio, en anchos del lienzo).
 * `lit` es el radio que en modo claro se dibuja como luz y no como tinta.
 */
function painter(canvas: HTMLCanvasElement): ((a: HTMLImageElement, b: HTMLImageElement, fade: number, hole: number, lit: number, light: boolean) => void) | null {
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
    // Oscuro: el brillo se vuelve transparencia. Claro: lo brillante se vuelve tinta oscura del mismo tono
    // (las líneas quedan definidas sobre papel) y solo el centro de la energía sigue siendo luz.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec2 uv; uniform sampler2D ta, tb; uniform float light, fade, hole, lit;
        void main() {
            vec3 a = mix(texture2D(ta, uv).rgb, texture2D(tb, uv).rgb, fade);
            float m = max(a.r, max(a.g, a.b)), n = min(a.r, min(a.g, a.b));
            float d = length((uv - vec2(.5, .6)) * vec2(1., .5625));
            float al = pow(clamp((m - .06) / .94, 0., 1.), .9);
            vec3 c = a / max(m, .001);
            float ink = smoothstep(.05, .95, m);
            float s = clamp((m - n) / max(m, .001) * 1.5, 0., 1.);
            vec3 deep = mix(vec3(.05, .08, .35), (a - n) / max(m - n, .001) * .75, s);
            float glow = (1. - smoothstep(lit * .84, lit * 1.17 + .0001, d)) * step(.001, lit);
            c = mix(c, mix(deep, min(c * 1.02, 1.), glow), light);
            al = mix(al, mix(ink, smoothstep(.08, .6, m), glow), light);
            al *= clamp((.88 - uv.y) / .14, 0., 1.); // se desvanece antes de los clientes
            if (hole > 0.) al *= smoothstep(hole * .85, hole * 1.25, d);
            gl_FragColor = vec4(c * al, al);
        }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const textures = [gl.createTexture(), gl.createTexture()];
    textures.forEach((t) => {
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
            gl.texParameteri(gl.TEXTURE_2D, k, v);
        }
    });
    const at = (name: string) => gl.getUniformLocation(prog, name);
    const u = { light: at('light'), fade: at('fade'), hole: at('hole'), lit: at('lit') };
    gl.uniform1i(at('ta'), 0);
    gl.uniform1i(at('tb'), 1);
    const loaded: (HTMLImageElement | null)[] = [null, null];
    const load = (i: number, img: HTMLImageElement) => {
        if (loaded[i] === img) return;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]!);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        loaded[i] = img;
    };
    return (a, b, fade, hole, lit, light) => {
        load(0, a);
        load(1, b);
        gl.uniform1f(u.light, light ? 1 : 0);
        gl.uniform1f(u.fade, fade);
        gl.uniform1f(u.hole, hole);
        gl.uniform1f(u.lit, lit);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
}
