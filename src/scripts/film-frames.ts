/**
 * Fotogramas de la película del hero, listos para dibujar sin trabar el scroll.
 *
 * Descomprimir un WebP grande toma ~13 ms: hecho al dibujar, traba la página. Aquí los archivos se
 * descargan comprimidos (pesan poco) y `createImageBitmap` los descomprime en segundo plano, solo los
 * cercanos a la posición actual y con adelanto en el sentido del scroll. Los lejanos se liberan.
 * Uno de cada KEEP queda siempre listo, por si alguien baja de golpe.
 */
const AHEAD = 11;
const BEHIND = 5;
const KEEP = 12;
const PARALLEL = 4;

export interface Frames {
    /** Avisa dónde está el scroll (en fotogramas) para preparar los siguientes. */
    focus(at: number): void;
    has(i: number): boolean;
    get(i: number): ImageBitmap | undefined;
    /** El más cercano que ya se puede dibujar, o -1. */
    nearest(i: number): number;
    /** Terminó la descarga. */
    ready(): boolean;
}

/** `step`: con ahorro de datos solo se descarga uno de cada `step`. */
export function createFrames(count: number, url: (i: number) => string, step: number, onFrame: () => void): Frames {
    const blobs: (Blob | undefined)[] = new Array(count);
    const bitmaps = new Map<number, ImageBitmap>();
    const busy = new Set<number>();
    let center = 0;
    let dir = 1;

    const range = (): [from: number, to: number] => {
        const c = Math.round(center);
        return dir > 0 ? [c - BEHIND, c + AHEAD] : [c - AHEAD, c + BEHIND];
    };
    const wanted = (i: number) => {
        const [from, to] = range();
        return i % KEEP === 0 || (i >= from && i <= to);
    };

    const pump = () => {
        for (const [i, b] of bitmaps) {
            if (!wanted(i)) { b.close(); bitmaps.delete(i); }
        }
        const [from, to] = range();
        const c = Math.round(center);
        const list: number[] = [];
        for (let i = Math.max(0, from); i <= Math.min(count - 1, to); i++) list.push(i);
        list.sort((a, b) => Math.abs(a - c) - Math.abs(b - c));
        for (let i = 0; i < count; i += KEEP) list.push(i);
        for (const i of list) {
            if (busy.size >= PARALLEL) return;
            const blob = blobs[i];
            if (!blob || busy.has(i) || bitmaps.has(i)) continue;
            busy.add(i);
            createImageBitmap(blob).then((b) => {
                if (wanted(i)) { bitmaps.set(i, b); onFrame(); } else b.close();
            }, () => { blobs[i] = undefined; }).finally(() => { busy.delete(i); pump(); });
        }
    };

    // Descarga: los primeros (se ven al entrar), luego 0, 16, 32… y los intermedios, para que siempre haya uno cercano
    const order: number[] = Array.from({ length: Math.min(14, count) }, (_, i) => i).filter((i) => i % step === 0);
    for (let s = 16; s >= step; s /= 2) {
        for (let i = 0; i < count; i += s) if (!order.includes(i)) order.push(i);
    }
    let pending = order.length;
    const load = async (): Promise<void> => {
        while (order.length) {
            const i = order.shift()!;
            try {
                const res = await fetch(url(i));
                if (res.ok) { blobs[i] = await res.blob(); pump(); }
            } catch { /* falta un fotograma: se usa el vecino */ }
            pending--;
        }
    };
    for (let i = 0; i < 6; i++) void load();

    return {
        focus(at) {
            if (Math.abs(at - center) > 0.01) dir = at > center ? 1 : -1;
            const moved = Math.round(at) !== Math.round(center);
            center = at;
            if (moved) pump();
        },
        has: (i) => bitmaps.has(i),
        get: (i) => bitmaps.get(i),
        nearest(i) {
            for (let d = 0; d < count; d++) {
                if (bitmaps.has(i - d)) return i - d;
                if (bitmaps.has(i + d)) return i + d;
            }
            return -1;
        },
        ready: () => pending === 0,
    };
}
