/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, aparecen las manos, el titular sube palabra por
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
import { createFrames } from './film-frames';
import { isScrolling, onScrollIdle } from './scroll-idle';

gsap.registerPlugin(ScrollTrigger);

/** Video de las manos (tools/build-film.py). Va aquí arriba porque `film()` se llama al cargar. */
const FILM = {
    dir: '/assets/img/hero/film2',
    d: { count: 106, fps: 16, w: 1440, h: 810 },
    m: { count: 53, fps: 8, w: 960, h: 540 },
    /** Momento (s) en el que la página se suelta: la esfera ya va cayendo. */
    unpin: 4.75,
    /** Esfera del video: [segundo, altura del centro (0–1), radio (en anchos)]. Siempre en x = 0,5. */
    orb: [[1.5, 0.5, 0], [1.8, 0.5, 0.022], [2.4, 0.5, 0.045], [3.2, 0.5, 0.064], [4.2, 0.51, 0.071], [4.45, 0.535, 0.071], [4.7, 0.61, 0.071], [5.05, 0.725, 0.071], [5.35, 0.88, 0.071], [5.6, 1.08, 0.071]],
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
 * Los fotogramas (tools/build-film.py) son opacos, con fondo negro. Un shader convierte el brillo
 * en transparencia, así las manos se ven sobre el papel, las órbitas y la aurora en los dos temas
 * con un solo juego de imágenes. Sin WebGL queda la imagen inicial.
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
    canvas.addEventListener('webglcontextlost', () => { box.classList.remove('is-on'); stopped = true; });

    /** Scroll suavizado (px desde el inicio del hero). */
    const state = { y: 0 };
    let drawn = '';
    let lastAt = 0;
    let lite = false;
    let stopped = false;

    // ---------- Recorrido ----------
    // Mientras el hero está fijo corre el video hasta `unpin`; el resto sigue al bajar la página.
    // Cuando la esfera se desprende de los dedos, el neutrón (neutron.ts) toma su lugar: la del video
    // se borra y queda solo su estela.
    const neutron = createNeutron();
    const index = document.querySelector<HTMLElement>('#servicios .section-head__index');
    const dot = document.createElement('span');
    dot.className = 'neutron-dot';
    dot.setAttribute('aria-hidden', 'true');
    if (neutron) index?.append(dot);

    let pinned = 1; // scroll en el que el hero se suelta
    let landing = 2; // scroll en el que el neutrón aterriza
    let radius = 60;
    let area: Area = { foot: 0.8, text: [2, 2, 2, 2] };
    const clamp = gsap.utils.clamp(0, 1);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const measure = () => {
        fit();
        pinned = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top;
        const target = index ? dot.getBoundingClientRect().top - top : pinned + window.innerHeight;
        landing = Math.max(pinned + 1, target - window.innerHeight * 0.6);
        radius = box.offsetWidth * 0.071;
        neutron?.size(radius);
        // offset*: posiciones sin las transformaciones de la intro ni del puntero
        const place = (el: HTMLElement | null): [x: number, y: number] => {
            let x = 0, y = 0;
            for (let e = el; e && e !== root; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
            return [x, y];
        };
        const lead = root.querySelector<HTMLElement>('.hero__lead')!;
        const clients = root.querySelector<HTMLElement>('.hero__clients')!;
        const [bx, by] = place(box).map((v, i) => v - (i ? box.offsetHeight : box.offsetWidth) / 2) as [number, number]; // translate: -50% -50%
        const u = (x: number) => (x - bx) / box.offsetWidth;
        const v = (y: number) => (y - by) / box.offsetHeight;
        const [lx, ly] = place(lead);
        area = { foot: v(place(clients)[1]), text: [u(lx), v(ly), u(lx + lead.offsetWidth), v(ly + lead.offsetHeight)] };
        drawn = '';
    };

    /** Altura y radio de la esfera del video en el segundo `t`. */
    const orbAt = (t: number): [y: number, r: number] => {
        const k = FILM.orb.findIndex((o) => o[0] > t);
        if (k === 0) return [0.5, 0];
        const [a, b] = k < 0 ? [FILM.orb.at(-1)!, FILM.orb.at(-1)!] : [FILM.orb[k - 1]!, FILM.orb[k]!];
        const f = a === b ? 0 : (t - a[0]) / (b[0] - a[0]);
        return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
    };

    /** Segundo del video según el avance fijo: el último cuarto es para la caída, que si no pasa muy rápido. */
    const pinnedTime = (p: number) => (p < 0.75 ? (p / 0.75) * 4.1 : mix(4.1, FILM.unpin, (p - 0.75) / 0.25));

    const draw = (settled = false) => {
        if (stopped) return;
        const light = document.documentElement.dataset.theme !== 'dark';
        const vh = window.innerHeight;
        const t = state.y < pinned
            ? pinnedTime(state.y / pinned)
            : mix(FILM.unpin, count / fps, clamp((state.y - pinned) / (vh * 0.8)));
        // Entre dos fotogramas se funden ambos, así el avance lento no va a saltos. Si va rápido o
        // ya se detuvo, uno solo: menos trabajo y sin contornos dobles.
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
            const [cy, r] = orbAt((pair ? at : a) / fps);
            const hole = neutron && a / fps > 4.35 ? r * 1.12 : 0;
            const key = `${a}|${pair ? x.toFixed(2) : ''}|${light}|${hole > 0}`;
            if (key !== drawn) {
                paint(a, frames.get(a)!, pair ? a + 1 : a, frames.get(pair ? a + 1 : a)!, pair ? x : 0, cy, r, hole, light, area);
                drawn = key;
                box.classList.add('is-on');
            }
        }

        // ---------- Neutrón ----------
        if (!neutron) return;
        const done = state.y >= landing - 1;
        dot.classList.toggle('is-on', done);
        const alpha = clamp((t - 4.2) / 0.15);
        if (alpha <= 0 || done) { neutron.hide(); return; }
        const film = box.getBoundingClientRect();
        const orbTop = (sec: number) => film.top + film.height * orbAt(sec)[0];
        if (state.y < pinned) {
            // Sigue exactamente a la esfera del video, que ya se desprendió
            neutron.move(film.left + film.width / 2, orbTop(t), radius, clamp((t - 4.4) / 0.35) * 0.5, alpha);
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

    const frames = createFrames(count, (i) => `${FILM.dir}/${set}/${String(i).padStart(3, '0')}.webp`, saveData ? 4 : 1, () => draw());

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
        if (!lite && frames.ready() && ms < 200) {
            slowTicks = ms > 27 ? slowTicks + 1 : Math.max(0, slowTicks - 0.5);
            if (slowTicks > 18) {
                lite = true;
                neutron?.lite();
            }
        }
        if (lite) sharp(false);
        draw();
        clearTimeout(settle);
        settle = window.setTimeout(() => { sharp(true); draw(true); }, 120); // al detenerse queda un solo fotograma, nítido
    };

    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    gsap.to(state, {
        y: () => landing, ease: 'none', onUpdate: onMove,
        scrollTrigger: { trigger: track, start: 'top top', end: () => `+=${landing}`, scrub: 0.45, invalidateOnRefresh: true },
    });
}

/** Zonas del hero en coordenadas del lienzo (0–1): dónde empiezan los clientes y dónde está el párrafo. */
interface Area { foot: number; text: [x0: number, y0: number, x1: number, y1: number] }

interface Painter {
    /** Fotogramas `ia` e `ib` (índice e imagen) fundidos según `x`. `cy` y `r`: esfera; `hole`: cuánto se borra. */
    (ia: number, a: ImageBitmap, ib: number, b: ImageBitmap, x: number, cy: number, r: number, hole: number, light: boolean, area: Area): void;
    resize(w: number, h: number): void;
}

/**
 * Prepara WebGL y devuelve la función que pinta un fotograma sin su fondo negro. En modo claro la
 * esfera se dibuja como luz y no como tinta. Radios en anchos del lienzo.
 */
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
    // Oscuro: el brillo se vuelve transparencia. Claro: lo brillante se vuelve tinta oscura del mismo tono
    // (las líneas quedan definidas sobre papel) y solo el centro de la energía sigue siendo luz.
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec2 uv; uniform sampler2D ta, tb; uniform float x;
        uniform float light, cy, r, hole, foot; uniform vec4 text;
        void main() {
            vec3 a = texture2D(ta, uv).rgb;
            if (x > 0.) a = mix(a, texture2D(tb, uv).rgb, x);
            float m = max(a.r, max(a.g, a.b)), n = min(a.r, min(a.g, a.b));
            float d = length((uv - vec2(.5, cy)) * vec2(1., .5625));
            float al = pow(clamp((m - .06) / .94, 0., 1.), .9);
            vec3 c = a / max(m, .001);
            float ink = smoothstep(.05, .95, m);
            float s = clamp((m - n) / max(m, .001) * 1.5, 0., 1.);
            vec3 deep = mix(vec3(.05, .08, .35), (a - n) / max(m - n, .001) * .75, s);
            // Rayos y estela: también son luz, con su color y sus hebras, no tinta
            float energy = max((1. - smoothstep(r * 1.7, r * 2.3 + .0001, d)) * smoothstep(.12, .4, a.b - a.r),
                (1. - smoothstep(.08, .13, abs(uv.x - .5))) * smoothstep(.40, .47, uv.y)) * step(.001, r);
            float glow = (1. - smoothstep(r * 1.02, r * 1.3 + .0001, d)) * step(.001, r);
            vec3 ray = pow(c, vec3(1.35));
            c = mix(c, mix(mix(deep, ray, energy), min(c * 1.02, 1.), glow), light);
            al = mix(al, mix(mix(ink, pow(al, 1.25), energy), smoothstep(.08, .6, m), glow), light);
            al *= smoothstep(0., .16, uv.y) * (1. - smoothstep(min(foot - .07, .88), min(foot + .01, .99), uv.y)); // bordes: arriba y antes de los clientes
            vec2 o = max(max(text.xy - uv, uv - text.zw), 0.) / vec2(.035, .05); // tenue detrás del párrafo
            al *= mix(.2, 1., smoothstep(0., 1., length(o)));
            if (hole > 0.) al *= smoothstep(hole, hole * 1.25, d);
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
    // Dos texturas: los fotogramas pares van en una y los impares en la otra, así al avanzar solo se sube uno
    const textures = [0, 1].map((unit) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
            gl.texParameteri(gl.TEXTURE_2D, k, v);
        }
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        return t;
    });
    const held = [-1, -1];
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
    const u = { ta: at('ta'), tb: at('tb'), x: at('x'), light: at('light'), cy: at('cy'), r: at('r'), hole: at('hole'), foot: at('foot'), text: at('text') };
    const resize = (cw: number, ch: number) => {
        canvas.width = cw;
        canvas.height = ch;
        gl.viewport(0, 0, cw, ch);
    };
    resize(w, h);
    const paint: Painter = (ia, a, ib, b, x, cy, r, hole, light, area) => {
        const ua = upload(ia, a);
        const ub = ib === ia ? ua : upload(ib, b);
        gl.uniform1i(u.ta, ua);
        gl.uniform1i(u.tb, ub);
        gl.uniform1f(u.x, x);
        gl.uniform1f(u.foot, area.foot);
        gl.uniform4f(u.text, ...area.text);
        gl.uniform1f(u.light, light ? 1 : 0);
        gl.uniform1f(u.cy, cy);
        gl.uniform1f(u.r, r);
        gl.uniform1f(u.hole, hole);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    paint.resize = resize;
    return paint;
}
