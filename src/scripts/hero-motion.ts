/**
 * Motion graphics del hero de la portada (GSAP).
 *
 * 1. Intro (~2.6 s): las órbitas se dibujan, aparecen las manos, el titular sube palabra por
 *    palabra y "software" toma el color de marca.
 * 2. Ambiente (en bucle, solo mientras el hero está a la vista): las estrellas titilan y unas
 *    partículas recorren las órbitas.
 * 3. Scroll: el hero queda fijo (CSS, `.hero-track`) y las manos avanzan con el scroll: se acercan,
 *    encienden la energía y, al último fotograma, sigue la página. Ver `film()`.
 *
 * Sin JS o con "reducir movimiento" no corre: el CSS muestra el hero completo (ver main.ts).
 * En pantallas chicas hay menos partículas y los fotogramas son más livianos.
 */
import './loader'; // primero: pausa las animaciones mientras está la pantalla de carga
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
    fit();
    ScrollTrigger.addEventListener('refreshInit', fit);

    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const set = saveData || window.matchMedia('(max-width: 700px)').matches ? 'm' : 'd';
    const { count, w, h } = SETS[set];
    canvas.width = w;
    canvas.height = h;
    const paint = painter(canvas);
    if (!paint) return;
    canvas.addEventListener('webglcontextlost', () => { box.classList.remove('is-on'); stopped = true; });

    const frames: (HTMLImageElement | undefined)[] = new Array(count);
    const state = { frame: 0 };
    let drawn = '';
    let stopped = false;

    /** Dibuja el fotograma pedido o, si no llegó todavía, el más cercano. */
    const draw = () => {
        if (stopped) return;
        const want = Math.round(state.frame);
        const light = document.documentElement.dataset.theme !== 'dark';
        for (let d = 0; d < count; d++) {
            const i = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
            if (i < 0) continue;
            const key = `${i}${light}`;
            if (key !== drawn) {
                paint(frames[i]!, light);
                drawn = key;
                box.classList.add('is-on');
            }
            return;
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

    gsap.to(state, {
        frame: count - 1, ease: 'none', onUpdate: draw,
        scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
    });
}

/** Prepara WebGL y devuelve la función que pinta un fotograma sin su fondo negro. */
function painter(canvas: HTMLCanvasElement): ((img: HTMLImageElement, light: boolean) => void) | null {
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
    // Claro: colores más profundos para que se lean sobre papel; el núcleo de luz sigue blanco
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `
        precision mediump float; varying vec2 uv; uniform sampler2D t; uniform float light;
        void main() {
            vec3 a = texture2D(t, uv).rgb;
            float m = max(a.r, max(a.g, a.b));
            float al = clamp((m - .06) / .94, 0., 1.);
            vec3 c = a / max(m, .001);
            float white = clamp((min(a.r, min(a.g, a.b)) - .72) / .28, 0., 1.);
            c = mix(c, mix(pow(c, vec3(1.6)) * .86, vec3(1.), white), light);
            al = pow(al, mix(.9, .85, light)) * clamp((.88 - uv.y) / .14, 0., 1.); // se desvanece antes de los clientes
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
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
        gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    const light = gl.getUniformLocation(prog, 'light');
    return (img, isLight) => {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        gl.uniform1f(light, isLight ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
}
