/**
 * Neutrón del hero: la esfera de energía que sueltan las manos al final del recorrido.
 *
 * Se dibuja con un shader (nítido a cualquier tamaño y con vida propia) en un <canvas> fijo sobre la
 * página. Baja con el scroll, cruza los clientes y la franja, y aterriza junto al número de la sección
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
}

const FRAG = `
precision highp float;
uniform vec2 res; uniform float time, trail, light;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float noise3(vec3 p) {
    float z = floor(p.z), f = fract(p.z); f = f * f * (3. - 2. * f);
    return mix(noise(p.xy + z * vec2(37.2, 17.9)), noise(p.xy + (z + 1.) * vec2(37.2, 17.9)), f);
}
void main() {
    // Coordenadas en radios, con la esfera en el origen y "y" hacia arriba
    vec2 p = gl_FragCoord.xy / res * vec2(${BOX_W}., ${BOX_H}.) - vec2(${BOX_W / 2}, ${BOX_H - CENTER_Y});
    float r = length(p);
    // Fuera del halo y de la estela no hay nada que calcular: ahorra la mayor parte del lienzo
    if (r > 3.4 && (abs(p.x) > 1.6 || p.y < 0.)) { gl_FragColor = vec4(0.); return; }
    float in1 = smoothstep(1.03, .96, r);
    float fil = 0., web = 0.;
    if (r < 1.04) {
    // Red eléctrica sobre la superficie de la esfera, como en el video
    vec3 q = vec3(p, sqrt(max(0., 1. - r * r)));
    float ca = cos(time * .5), sa = sin(time * .5);
    q.xz = mat2(ca, -sa, sa, ca) * q.xz;
    q += .22 * (noise3(q * 3. + time * .4) - .5);
    float n1 = 1. - abs(noise3(q * 3.4 + 5.) * 2. - 1.), n2 = 1. - abs(noise3(q * 5.2 - 7.) * 2. - 1.);
    fil = pow(n1, 14.) + .9 * pow(n2, 15.);
    web = (pow(n1, 4.) + pow(n2, 4.)) * .45 * in1; // resplandor alrededor de los rayos
    fil = clamp(fil, 0., 1.) * in1;
    }
    float core = exp(-r * r * 5.) * .35;
    float rim = smoothstep(.72, 1., r) * in1;
    float halo = exp(-max(r - .9, 0.) * 2.4) * (1. - in1) * smoothstep(3.4, 1.6, r);
    // Estela: se afina hacia arriba
    float up = max(p.y, 0.), len = 1.5 + 7. * trail;
    float w = .85 * (1. - clamp(up / len, 0., 1.));
    float t = exp(-pow(p.x / max(w, .02), 2.) * 1.8) * pow(1. - clamp(up / len, 0., 1.), 1.6) * step(0., p.y) * trail * (1. - in1);
    t *= .65 + .5 * noise(vec2(p.x * 5., p.y * 1.6 - time * 5.));
    float al = clamp(in1 * .88 + core + rim * .4 + (halo * .5 + t * .8), 0., 1.);
    vec3 outer = mix(vec3(.16, .52, 1.), vec3(.05, .36, .95), light);
    vec3 body = mix(vec3(.05, .34, .82), vec3(.32, .85, 1.), clamp(rim * .9 + fil * .5 + web, 0., 1.));
    vec3 c = mix(outer, body, in1);
    c = mix(c, vec3(1.), clamp(core * .5 + fil * .85 + rim * .25, 0., 1.));
    gl_FragColor = vec4(c * al, al);
}`;

export function createNeutron(): Neutron | null {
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
    const u = Object.fromEntries(['res', 'time', 'trail', 'light'].map((k) => [k, gl.getUniformLocation(prog, k)]));

    canvas.className = 'neutron';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);

    let base = 1;
    let quality = 1.25;
    let trail = 0;
    let visible = false;
    const render = () => {
        gl.uniform2f(u.res!, canvas.width, canvas.height);
        gl.uniform1f(u.time!, gsap.ticker.time % 1000);
        gl.uniform1f(u.trail!, trail);
        gl.uniform1f(u.light!, document.documentElement.dataset.theme === 'dark' ? 0 : 1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const hide = () => {
        if (!visible) return;
        visible = false;
        gsap.ticker.remove(render);
        canvas.style.visibility = 'hidden';
    };
    return {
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
