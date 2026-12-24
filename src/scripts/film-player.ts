/**
 * Conecta la página con el motor de la película (film-engine.ts). Lo corre en un worker; si el navegador no puede
 * dibujar ahí, lo corre en la página con el mismo comportamiento.
 */
import type { Engine, EngineOptions, FromEngine, ToEngine } from './film-engine';

export interface FilmPlayer {
    /** Todo descargado y listo para empezar; `false` si no se puede mostrar la película. */
    ready: Promise<boolean>;
    /** Avance de la descarga, 0–1. */
    progress(): number;
    seek(t: number): void;
    /** Espera con el plasma girando (en FILM.hold), hasta el próximo `seek`. */
    idle(): void;
    theme(light: boolean): void;
    size(w: number, h: number): void;
    /** Hasta qué segundo se dibujó lo pedido con `seek`. */
    shown(): number;
    /** El lienzo actual (cambia si hubo que salir del worker). */
    canvas(): HTMLCanvasElement;
}

export function createPlayer(first: HTMLCanvasElement, set: EngineOptions['set'], light: boolean, onFail: () => void): FilmPlayer {
    // ?film=debug guarda cada posición dibujada en window.__film, para revisar que la animación no salte
    const log: [ms: number, t: number][] | null = new URLSearchParams(location.search).get('film') === 'debug' ? [] : null;
    if (log) (window as unknown as { __film: typeof log }).__film = log;
    let shown = 0;
    let canvas = first;
    let value = 0;
    let send: (m: ToEngine) => void = () => undefined;
    let settle: (ok: boolean) => void = () => undefined;
    const ready = new Promise<boolean>((r) => { settle = r; });
    // Último estado, por si hay que pasarlo al motor de respaldo
    const last = { t: 0, light, w: canvas.width, h: canvas.height };

    const receive = (m: FromEngine) => {
        if (m.type === 'progress') value = m.value;
        else if (m.type === 'ready') settle(true);
        else if (m.type === 'failed') { settle(false); onFail(); }
        else {
            shown = m.t;
            log?.push([Math.round(performance.now()), m.frame]);
        }
    };

    const inPage = async () => {
        const { createEngine } = await import('./film-engine');
        const engine: Engine | null = createEngine(canvas, { set, light: last.light }, receive);
        if (!engine) return;
        send = (m) => {
            if (m.type === 'seek') engine.seek(m.t);
            else if (m.type === 'idle') engine.idle();
            else if (m.type === 'theme') engine.theme(m.light);
            else if (m.type === 'size') engine.size(m.w, m.h);
        };
        engine.size(last.w, last.h);
        engine.seek(last.t);
    };

    const inWorker = (): boolean => {
        if (typeof OffscreenCanvas === 'undefined' || !canvas.transferControlToOffscreen) return false;
        // Safari 16 tiene OffscreenCanvas, pero sin WebGL
        try { if (!new OffscreenCanvas(1, 1).getContext('webgl')) return false; } catch { return false; }
        let started = false;
        const worker = new Worker(new URL('./film-worker.ts', import.meta.url), { type: 'module' });
        const giveUp = () => {
            if (started) return;
            started = true;
            worker.terminate();
            // Un lienzo entregado al worker no se puede recuperar: se reemplaza por otro igual
            const fresh = canvas.cloneNode() as HTMLCanvasElement;
            canvas.replaceWith(fresh);
            canvas = fresh;
            void inPage();
        };
        worker.onerror = giveUp;
        worker.onmessage = ({ data }: MessageEvent<FromEngine>) => {
            if (data.type === 'failed' && !started) { giveUp(); return; }
            started = true;
            receive(data);
        };
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ type: 'init', canvas: offscreen, options: { set, light } } satisfies ToEngine, [offscreen]);
        send = (m) => worker.postMessage(m);
        return true;
    };
    if (!inWorker()) void inPage();

    return {
        ready,
        progress: () => value,
        shown: () => shown,
        canvas: () => canvas,
        seek(t) { if (t !== last.t) { last.t = t; send({ type: 'seek', t }); } },
        idle: () => send({ type: 'idle' }),
        theme(next) { if (next !== last.light) { last.light = next; send({ type: 'theme', light: next }); } },
        size(w, h) { if (w !== last.w || h !== last.h) { last.w = w; last.h = h; send({ type: 'size', w, h }); } },
    };
}
