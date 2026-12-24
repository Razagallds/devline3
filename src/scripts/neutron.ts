/**
 * Neutrón del hero: la esfera de energía que sueltan las manos al final del recorrido.
 *
 * Es el remolino del video (orb-*.webp, de tools/build-film.py) girando, más un halo y una estela que dibuja
 * un shader, en un <canvas> fijo sobre la página. Baja con el scroll, cruza los clientes y la franja, y aterriza junto al número de la sección
 * "Servicios", donde queda como un punto encendido. La posición la calcula `film()` en hero-motion.ts.
 */
import { gsap } from 'gsap';

/** Medidas del lienzo en radios de la esfera: deja lugar para el halo y la estela (hacia arriba). */
const BOX_W = 7;
const BOX_H = 13;
const CENTER_Y = 9.5;

export interface Neutron {
    /** x, y: centro en la ventana; r: radio en px; trail: 0–1; alpha: 0–1. */
    move(x: number, y: number, r: number, trail: number, alpha: number): void;
    hide(): void;
    /** Radio de referencia (el mayor que tendrá): fija la resolución. */
    size(r: number): void;
    /** Menos resolución, para equipos lentos. */
    lite(): void;
    /** El remolino ya está cargado y dibujado una vez (así no se traba al aparecer). */
    ready: Promise<unknown>;
}

const FRAG = `
precision highp float;
uniform vec2 res; uniform float time, trail, light; uniform sampler2D orb;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
    // Coordenadas en radios, con la esfera en el origen y "y" hacia arriba
    vec2 p = gl_FragCoord.xy / res * vec2(${BOX_W}., ${BOX_H}.) - vec2(${BOX_W / 2}, ${BOX_H - CENTER_Y});
    float r = length(p);
    // Fuera del halo y de la estela no hay nada que calcular: ahorra la mayor parte del lienzo
    if (r > 3.4 && (abs(p.x) > 1.6 || p.y < 0.)) { gl_FragColor = vec4(0.); return; }
    // Remolino: color arriba y recorte abajo en la misma imagen; abarca 1,875 radios
    vec4 o = vec4(0.);
    if (r < 1.875) {
        float an = time * 4.2, ca = cos(an), sa = sin(an);
        vec2 s = mat2(ca, sa, -sa, ca) * p / 3.75 + .5;
        s.y = clamp(1. - s.y, .003, .997) * .5;
        float a = texture2D(orb, vec2(s.x, s.y + .5)).r;
        o = vec4(clamp(texture2D(orb, s).rgb - light * (1. - a), 0., a), a) * smoothstep(1.875, 1.5, r);
    }
    float halo = exp(-max(r - .9, 0.) * 2.2) * smoothstep(3.4, 1.4, r) * .42;
    // Estela: se afina hacia arriba y pasa de celeste a rosa, como en el video
    float up = max(p.y, 0.), len = 1.5 + 7. * trail, k = clamp(up / len, 0., 1.);
    float w = .75 * (1. - k);
    float sway = (noise(vec2(p.y * .9 - time * 2.5, 3.)) - .5) * .5 * k;
    float t = exp(-pow((p.x + sway) / max(w, .02), 2.) * 1.8) * pow(1. - k, 1.4) * step(0., p.y) * trail;
    t *= .6 + .6 * noise(vec2(p.x * 5., p.y * 1.6 - time * 5.));
    float al = clamp(halo + t * .75, 0., 1.);
    vec3 c = mix(mix(vec3(.16, .8, .95), vec3(.1, .6, .95), light), vec3(.95, .15, .45), smoothstep(.35, .9, k));
    // El remolino va encima del halo y la estela
    vec4 back = vec4(c * al, al) * (1. - o.a);
    gl_FragColor = o + back;
}`;

export function createNeutron(dir: string): Neutron | null {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    const shader = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['res', 'time', 'trail', 'light', 'orb'].map((k) => [k, gl.getUniformLocation(prog, k)]));

    // Una textura por tema: 0 oscuro, 1 claro
    const ready = Promise.all((['dark', 'light'] as const).map((theme, unit) => new Promise<void>((resolve) => {
        const img = new Image();
        img.onerror = () => resolve();
        img.onload = () => {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
                gl.texParameteri(gl.TEXTURE_2D, k, v);
            }
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            resolve();
        };
        img.src = `${dir}/orb-${theme}.webp`;
    }))).then(() => render());

    canvas.className = 'neutron';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);

    let base = 1;
    let quality = 1.75;
    let trail = 0;
    let visible = false;
    const render = () => {
        gl.uniform2f(u.res!, canvas.width, canvas.height);
        gl.uniform1f(u.time!, gsap.ticker.time % 1000);
        gl.uniform1f(u.trail!, trail);
        const light = document.documentElement.dataset.theme === 'dark' ? 0 : 1;
        gl.uniform1f(u.light!, light);
        gl.uniform1i(u.orb!, light);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const hide = () => {
        if (!visible) return;
        visible = false;
        gsap.ticker.remove(render);
        canvas.style.visibility = 'hidden';
    };
    return {
        ready,
        lite() { quality = 0.7; this.size(base); },
        size(r) {
            base = r;
            const dpr = Math.min(window.devicePixelRatio || 1, quality);
            canvas.style.width = `${BOX_W * r}px`;
            canvas.style.height = `${BOX_H * r}px`;
            canvas.width = Math.round(BOX_W * r * dpr);
            canvas.height = Math.round(BOX_H * r * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
        },
        move(x, y, r, tr, alpha) {
            trail = tr;
            const k = r / base;
            canvas.style.transform = `translate3d(${(x - (BOX_W / 2) * r).toFixed(1)}px, ${(y - CENTER_Y * r).toFixed(1)}px, 0) scale(${k.toFixed(3)})`;
            canvas.style.opacity = alpha.toFixed(3);
            if (!visible) {
                visible = true;
                canvas.style.visibility = 'visible';
                gsap.ticker.add(render); // solo se anima mientras se ve
            }
        },
        hide,
    };
}
