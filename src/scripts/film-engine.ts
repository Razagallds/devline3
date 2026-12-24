/**
 * Motor de la película del hero: descarga, decodifica y dibuja los brazos. Corre en un worker (film-worker.ts),
 * fuera del hilo de la página, así ni la carga ni las demás animaciones lo interrumpen, ni él a ellas.
 *
 * - Baja completo el video del tema (`*.film`, de tools/build-film.py) y lo decodifica cuadro por cuadro con
 *   WebCodecs, normalmente por hardware. Solo mantiene listos los cuadros cercanos, con adelanto hacia donde se va.
 * - Cada cuadro trae el color arriba y el recorte abajo: al llegar se juntan en una textura con transparencia.
 * - Mientras carga mide cuánto tarda el equipo en preparar un cuadro. Si es lento (por ejemplo, sin aceleración
 *   gráfica) pasa a un modo liviano: el video chico y menos trabajo por cuadro.
 * - Sin WebCodecs, o si el decodificador falla, usa los mismos cuadros como imágenes sueltas.
 */
import { FILM, orbAt } from './film-config';

export interface EngineOptions { set: '' | '-m'; light: boolean }
export type ToEngine =
    | { type: 'init'; canvas: OffscreenCanvas; options: EngineOptions }
    | { type: 'seek'; t: number }
    | { type: 'theme'; light: boolean }
    | { type: 'size'; w: number; h: number };
export type FromEngine =
    | { type: 'progress'; value: number }
    | { type: 'ready' }
    /** No hay WebGL (o se perdió): queda la imagen fija. */
    | { type: 'failed' }
    /** Posición recién dibujada, en segundos. */
    | { type: 'shown'; t: number };

/** Cuadros listos hacia donde se va y hacia atrás: normal y en modo liviano. */
const WINDOW = [[14, 7], [7, 1]] as const;
/** Milisegundos por cuadro a partir de los cuales el equipo se considera lento. */
const SLOW = 9;
/** Cuadros que se envían a decodificar sin esperar respuesta. */
const QUEUE = 8;
const STEP_US = 33_333;

interface Index { codec: string; description: string; w: number; h: number; fps: number; gop: number; sizes: number[] }
/** De dónde salen los cuadros: el video o las imágenes sueltas. */
interface Source { count: number; fps: number; w: number; h: number; /** Descarga terminada. */ loaded: boolean; pump(): void; close(): void }

export function createEngine(canvas: OffscreenCanvas | HTMLCanvasElement, options: EngineOptions, post: (m: FromEngine) => void) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }) as WebGLRenderingContext | null;
    if (!gl) { post({ type: 'failed' }); return null; }
    const lost = () => { dead = true; source?.close(); post({ type: 'failed' }); };
    canvas.addEventListener('webglcontextlost', lost);

    let dead = false;
    let light = options.light; // tema pedido
    let shownLight = light; // tema de los cuadros que se están dibujando
    let source: Source | null = null;
    let time = 0;
    let dir = 1;
    let ready = false;
    let set = options.set;
    // Sin tarjeta gráfica, el navegador dibuja con el procesador: directo al modo liviano
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const software = /swiftshader|llvmpipe|basic render|software/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    let lite = software;
    if (lite) set = '-m';
    const ahead = () => WINDOW[lite ? 1 : 0][0];
    const behind = () => WINDOW[lite ? 1 : 0][1];

    // ================================ WebGL ================================
    const program = (frag: string, vert: string) => {
        const prog = gl.createProgram()!;
        for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
            const s = gl.createShader(type)!;
            gl.shaderSource(s, src);
            gl.compileShader(s);
            gl.attachShader(prog, s);
        }
        gl.bindAttribLocation(prog, 0, 'p');
        gl.linkProgram(prog);
        return prog;
    };
    // Junta color y recorte. El video oscuro va sobre negro y el claro sobre blanco: al restar ese fondo queda el
    // color ya multiplicado por su transparencia, que es lo que espera el lienzo.
    const JOIN = `
        precision highp float; varying vec2 uv; uniform sampler2D t; uniform float light;
        vec4 joined(vec2 p) {
            p.y = clamp(p.y, .001, .999) * .5;
            float al = smoothstep(.02, .98, texture2D(t, vec2(p.x, p.y + .5)).r);
            return vec4(clamp(texture2D(t, p).rgb - light * (1. - al), 0., al), al);
        }`;
    const join = program(`${JOIN} void main() { gl_FragColor = joined(uv); }`, 'attribute vec2 p; varying vec2 uv; void main() { uv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }');
    // Dibuja en pantalla, con un poco de enfoque para que no se ablande al escalar. En modo liviano los cuadros se
    // guardan sin juntar: se juntan aquí y sin enfoque
    const buildShow = () => {
        const prog = program(`${lite ? '#define LITE\n' : ''}${JOIN}
        uniform vec2 px; uniform float cy, hole, ratio, slide;
        void main() {
            vec2 s = uv;
            if (slide > 0.) s.x = uv.x < .5 ? min(uv.x + slide, .5) : max(uv.x - slide, .5);
            #ifdef LITE
            vec4 c = joined(s);
            #else
            vec4 c = texture2D(t, s);
            vec4 n = texture2D(t, s + vec2(px.x, 0.)) + texture2D(t, s - vec2(px.x, 0.)) + texture2D(t, s + vec2(0., px.y)) + texture2D(t, s - vec2(0., px.y));
            c = clamp(c + (c - n * .25) * .45, 0., 1.);
            c.rgb = min(c.rgb, c.a);
            #endif
            c *= 1. - smoothstep(.95, 1., uv.y);
            if (hole > 0.) c *= smoothstep(hole * .8, hole, length((uv - vec2(.5, cy)) * vec2(1., ratio)));
            gl_FragColor = c;
        }`, 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }');
        const at = (name: string) => gl.getUniformLocation(prog, name);
        return { prog, light: at('light'), px: at('px'), cy: at('cy'), hole: at('hole'), ratio: at('ratio'), slide: at('slide') };
    };
    let show = buildShow();
    const joinLight = gl.getUniformLocation(join, 'light');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = () => {
        const t = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) {
            gl.texParameteri(gl.TEXTURE_2D, k, v);
        }
        return t;
    };
    const incoming = texture();

    // ============================ Cuadros listos ============================
    interface Slot { frame: number; tex: WebGLTexture; fbo: WebGLFramebuffer }
    let slots: Slot[] = [];
    const reserve = (w: number, h: number) => {
        slots.forEach((s) => { gl.deleteTexture(s.tex); gl.deleteFramebuffer(s.fbo); });
        slots = Array.from({ length: ahead() + behind() + 2 }, () => {
            const tex = texture();
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, lite ? h * 2 : h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            const fbo = gl.createFramebuffer()!;
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            return { frame: -1, tex, fbo };
        });
    };
    /** Imágenes que no se pudieron descargar: se usa la vecina. */
    const absent = new Set<number>();
    const has = (i: number) => absent.has(i) || slots.some((s) => s.frame === i);
    /** Cuadro en el que está la película. En la entrada se redondea hacia arriba: ver `slide`. */
    const focus = (): number => {
        const s = source!;
        const f = time * s.fps;
        const sliding = f * (30 / s.fps) < FILM.slide.length - 1;
        return Math.min(s.count - 1, Math.max(0, sliding ? Math.ceil(f - 0.001) : Math.round(f)));
    };
    const inWindow = (i: number): boolean => {
        const c = focus();
        return dir > 0 ? i >= c - behind() && i <= c + ahead() : i >= c - ahead() && i <= c + behind();
    };
    /** Cuadros que faltan, del más urgente al menos. */
    function* missing(): Generator<number> {
        const c = focus();
        const n = source!.count;
        for (let d = 0; d <= ahead(); d++) { const i = c + d * dir; if (i >= 0 && i < n && !has(i)) yield i; }
        for (let d = 1; d <= behind(); d++) { const i = c - d * dir; if (i >= 0 && i < n && !has(i)) yield i; }
    }
    const store = (i: number, image: TexImageSource) => {
        // Reemplaza a uno libre o que ya no hace falta (hay más lugares que cuadros en la ventana)
        const slot = slots.find((s) => s.frame < 0) ?? slots.find((s) => !inWindow(s.frame)) ?? slots[0]!;
        const start = performance.now();
        gl.bindTexture(gl.TEXTURE_2D, lite ? slot.tex : incoming);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.bindFramebuffer(gl.FRAMEBUFFER, slot.fbo);
        if (!lite) {
            gl.viewport(0, 0, source!.w, source!.h);
            gl.useProgram(join);
            gl.uniform1f(joinLight, shownLight ? 1 : 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        slot.frame = i;
        // Los primeros cuadros se miden: leer un píxel obliga a terminar el trabajo pendiente
        if (!lite && costs.length < 11) {
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
            costs.push(performance.now() - start);
            // La mediana: un pico suelto no significa que el equipo sea lento
            if (costs.length === 11 && [...costs].sort((a, b) => a - b)[5]! > SLOW) { goLite(); return; }
        }
        if (!ready && source!.loaded) checkReady();
        paintSoon();
    };

    const costs: number[] = [];
    const pixel = new Uint8Array(4);
    /** El equipo no alcanza: video chico y dibujo más simple. */
    const goLite = () => {
        lite = true;
        set = '-m';
        source?.close();
        source = null;
        show = buildShow();
        size(wide, high);
        void load();
    };

    // ================================ Dibujo ================================
    let queued = false;
    let drawn = '';
    let current = -99; // cuadro en pantalla
    const paintSoon = () => {
        if (queued || dead) return;
        queued = true;
        requestAnimationFrame(paint);
    };
    const paint = () => {
        queued = false;
        if (dead || !source) return;
        const c = focus();
        let best: Slot | null = null;
        for (const s of slots) if (s.frame >= 0 && (!best || Math.abs(s.frame - c) < Math.abs(best.frame - c))) best = s;
        if (!best) return;
        current = best.frame;
        const sec = best.frame / source.fps;
        // Entrada: el cuadro siguiente, corrido hacia afuera lo que todavía le falta para llegar
        const k = Math.round(sec * 30);
        const slide = best.frame === c && k < FILM.slide.length ? (Math.max(0, sec - time) * 30 * FILM.slide[k]!) / 1920 : 0;
        const hole = sec >= FILM.handoff + 0.12 ? FILM.radius * 2 : 0;
        const key = `${best.frame}|${slide.toFixed(5)}|${canvas.width}|${shownLight}`;
        if (key === drawn) return;
        drawn = key;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(show.prog);
        gl.bindTexture(gl.TEXTURE_2D, best.tex);
        gl.uniform1f(show.light, shownLight ? 1 : 0);
        gl.uniform2f(show.px, 1 / source.w, 1 / source.h);
        gl.uniform1f(show.cy, orbAt(sec));
        gl.uniform1f(show.hole, hole);
        gl.uniform1f(show.ratio, FILM.ratio);
        gl.uniform1f(show.slide, slide);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        post({ type: 'shown', t: slide ? time : sec });
    };

    // ================================ Fuentes ================================
    /** Avisa que se puede empezar: todo descargado y el comienzo ya decodificado. */
    const checkReady = () => {
        const c = focus();
        for (let i = c; i <= Math.min(source!.count - 1, c + ahead() - 1); i++) if (!has(i)) return;
        ready = true;
        post({ type: 'ready' });
    };
    const name = () => `${FILM.dir}/${light ? 'light' : 'dark'}${set}`;

    /** Video completo, decodificado con WebCodecs. */
    function videoSource(index: Index, data: Uint8Array): Source {
        const starts: number[] = [];
        index.sizes.reduce((sum, size) => { starts.push(sum); return sum + size; }, 0);
        const description = Uint8Array.from(atob(index.description), (c) => c.charCodeAt(0));
        const pending = new Set<number>();
        let decoder: VideoDecoder | null = null;
        let next = -1; // el que sigue en orden, o -1 si hay que partir de un cuadro completo
        let failures = 0;
        let got = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const open = () => {
            const d: VideoDecoder = new VideoDecoder({
                output(frame) {
                    const i = Math.round(frame.timestamp / STEP_US);
                    if (decoder === d && !dead) {
                        pending.delete(i);
                        got++;
                        failures = 0;
                        // Si se baja muy rápido, un cuadro ya pasado sirve igual mientras acerque la imagen a donde se está
                        if (!has(i) && (inWindow(i) || Math.abs(i - focus()) + 3 < Math.abs(current - focus()))) store(i, frame);
                    }
                    frame.close();
                    feed.pump();
                },
                error() {
                    if (decoder !== d) return;
                    // Puede ser pasajero: el navegador recupera decodificadores de pestañas en segundo plano
                    decoder = null;
                    pending.clear();
                    next = -1;
                    if (++failures > 2 || !got) void useImages();
                    else if (typeof document === 'undefined' || !document.hidden) setTimeout(() => feed.pump(), 100);
                },
            });
            d.configure({ codec: index.codec, description, codedWidth: index.w, codedHeight: index.h * 2, optimizeForLatency: true });
            decoder = d;
        };
        /** Si el decodificador retiene cuadros esperando más datos, se los pide. */
        const drain = () => {
            if (!pending.size || !decoder || decoder.state !== 'configured') return;
            next = -1;
            decoder.flush().then(() => { pending.clear(); feed.pump(); }, () => undefined);
        };
        const feed: Source = {
            count: index.sizes.length, fps: index.fps, w: index.w, h: index.h, loaded: true,
            pump() {
                if (dead || source !== feed) return;
                clearTimeout(timer);
                while (pending.size < QUEUE) {
                    let want = -1;
                    for (const i of missing()) if (!pending.has(i)) { want = i; break; }
                    if (want < 0) break;
                    const key = want - (want % index.gop);
                    if (next < 0 || next > want || next < key) next = key;
                    if (!decoder || decoder.state === 'closed') open();
                    // De `next` al que se quiere: los intermedios también se decodifican (dependen unos de otros)
                    const start = starts[next]!;
                    decoder!.decode(new EncodedVideoChunk({
                        type: next % index.gop ? 'delta' : 'key', timestamp: next * STEP_US, data: data.subarray(start, start + index.sizes[next]!),
                    }));
                    pending.add(next);
                    next = next + 1 < index.sizes.length ? next + 1 : -1;
                }
                if (pending.size) timer = setTimeout(drain, got ? 250 : 1000);
            },
            close() {
                clearTimeout(timer);
                const d = decoder;
                decoder = null;
                if (d && d.state !== 'closed') d.close();
            },
        };
        return feed;
    }

    /** Imágenes sueltas (respaldo). */
    async function useImages(): Promise<void> {
        const wanted = light;
        const { count, fps, w, h } = FILM.images[set];
        const blobs: (Blob | undefined)[] = new Array(count);
        let nextLoad = 0;
        let done = 0;
        await Promise.all(Array.from({ length: 6 }, async () => {
            while (nextLoad < count) {
                const i = nextLoad++;
                const get = () => fetch(`${name()}/${String(i).padStart(3, '0')}.webp`).then((r) => (r.ok ? r.blob() : undefined), () => undefined);
                blobs[i] = await get() ?? await get();
                if (light === wanted) post({ type: 'progress', value: ++done / count });
            }
        }));
        if (light !== wanted || dead) return;
        if (!blobs.some(Boolean)) { post({ type: 'failed' }); return; }
        const busy = new Set<number>();
        const feed: Source = {
            count, fps, w, h, loaded: true,
            pump() {
                if (dead || source !== feed) return;
                for (const i of missing()) {
                    if (busy.size >= 4) return;
                    const blob = blobs[i];
                    if (!blob) { absent.add(i); continue; }
                    if (busy.has(i)) continue;
                    busy.add(i);
                    createImageBitmap(blob).then((b) => {
                        if (source === feed && inWindow(i) && !has(i)) store(i, b);
                        b.close();
                    }, () => { blobs[i] = undefined; }).finally(() => { busy.delete(i); feed.pump(); });
                }
                if (!ready) checkReady();
            },
            close() { blobs.length = 0; },
        };
        use(feed);
    }

    const use = (s: Source) => {
        source?.close();
        source = s;
        shownLight = light;
        absent.clear();
        reserve(s.w, s.h);
        current = -99;
        s.pump();
    };

    /** Descarga el video del tema actual, con avance. */
    const files = new Map<string, Promise<{ index: Index; data: Uint8Array }>>();
    const download = (url: string) => {
        let file = files.get(url);
        if (!file) {
            file = (async () => {
                const res = await fetch(url);
                if (!res.ok || !res.body) throw new Error(String(res.status));
                const reader = res.body.getReader();
                const parts: Uint8Array[] = [];
                let size = 0;
                let total = 0;
                let first = 0;
                let index: Index | null = null;
                for (;;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    parts.push(value);
                    size += value.length;
                    if (!index) {
                        const head = concat(parts, size);
                        const len = size > 4 ? new DataView(head.buffer).getUint32(0, true) : Infinity;
                        if (size >= 4 + len) {
                            index = JSON.parse(new TextDecoder().decode(head.subarray(4, 4 + len))) as Index;
                            first = 4 + len;
                            total = first + index.sizes.reduce((a, b) => a + b, 0);
                        }
                    }
                    if (total && name() + '.film' === url) post({ type: 'progress', value: Math.min(1, size / total) });
                }
                if (!index || size !== total) throw new Error('incompleto');
                return { index, data: concat(parts, size).subarray(first) };
            })();
            files.set(url, file);
            file.catch(() => files.delete(url));
        }
        return file;
    };
    const concat = (parts: Uint8Array[], size: number): Uint8Array<ArrayBuffer> => {
        const out = new Uint8Array(size);
        parts.reduce((o, p) => { out.set(p, o); return o + p.length; }, 0);
        return out;
    };
    const load = async () => {
        const url = `${name()}.film`;
        try {
            if (typeof VideoDecoder === 'undefined') throw new Error('sin WebCodecs');
            const { index, data } = await download(url).catch(() => download(url)); // un reintento
            const ok = await VideoDecoder.isConfigSupported({ codec: index.codec, codedWidth: index.w, codedHeight: index.h * 2 });
            if (!ok.supported) throw new Error('sin H.264');
            if (url === `${name()}.film` && !dead) use(videoSource(index, data));
        } catch {
            if (url === `${name()}.film` && !dead) await useImages();
        }
    };
    // Sin tarjeta gráfica, el lienzo se achica un poco mientras se mueve y vuelve a su tamaño al detenerse
    let moving = false;
    let rest: ReturnType<typeof setTimeout> | undefined;
    const move = () => {
        clearTimeout(rest);
        rest = setTimeout(() => { moving = false; size(wide, high); }, 160);
        if (moving) return;
        moving = true;
        size(wide, high);
    };
    let wide = canvas.width;
    let high = canvas.height;
    const size = (w: number, h: number) => {
        wide = w;
        high = h;
        const k = moving ? 0.8 : 1;
        if (canvas.width === Math.round(w * k) && canvas.height === Math.round(h * k)) return;
        canvas.width = Math.round(w * k); // borra el lienzo: hay que redibujar en este mismo cuadro
        canvas.height = Math.round(h * k);
        drawn = '';
        paint();
    };
    void load();

    return {
        seek(t: number) {
            if (t === time) return;
            dir = t > time ? 1 : -1;
            time = t;
            source?.pump();
            if (software) move();
            paintSoon();
        },
        /** Cambia de tema: se siguen viendo los brazos actuales hasta tener los nuevos. */
        theme(next: boolean) {
            if (next === light) return;
            light = next;
            void load();
        },
        size,
    };
}
export type Engine = NonNullable<ReturnType<typeof createEngine>>;
