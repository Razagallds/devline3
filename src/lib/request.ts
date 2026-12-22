/**
 * Protecciones comunes de las funciones /api/*: origen, tamaño del cuerpo y límite de uso.
 * Solo APIs web estándar, para que corra igual en Cloudflare, Vercel y `npm run dev`.
 */

/** Comando de Redis (Upstash). La conexión se crea en api/contacto.ts. */
export type RedisCommand = (command: string[]) => Promise<unknown>;

/**
 * ¿La petición viene de la propia web? El navegador manda siempre Origin en un POST y ningún
 * sitio puede falsearlo; "null" (iframe aislado, archivo local) y valores raros cuentan como ajenos.
 * Un programa fuera del navegador sí puede inventarlo: para eso está allowed().
 */
export function isSameOrigin(request: Request, { allowMissing = false } = {}): boolean {
    const origin = request.headers.get('origin');
    if (!origin) return allowMissing;
    try {
        return new URL(origin).host === new URL(request.url).host;
    } catch {
        return false;
    }
}

/** Lee el cuerpo sin pasar de `max` bytes. Devuelve null si es más grande (se corta la lectura). */
export async function readBody(request: Request, max: number): Promise<Uint8Array<ArrayBuffer> | null> {
    if (Number(request.headers.get('content-length')) > max) return null;
    if (!request.body) return new Uint8Array();
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > max) {
            await reader.cancel().catch(() => undefined);
            return null;
        }
        chunks.push(value);
    }
    const body = new Uint8Array(size);
    let at = 0;
    for (const chunk of chunks) {
        body.set(chunk, at);
        at += chunk.byteLength;
    }
    return body;
}

/** IP del visitante. En Cloudflare, cf-connecting-ip la pone la red y no se puede falsear. */
export function clientIp(request: Request): string {
    return request.headers.get('cf-connecting-ip')
        || (request.headers.get('x-forwarded-for') ?? '').split(',')[0]!.trim()
        || 'desconocida';
}

const memory = new Map<string, { count: number; until: number }>();
const MEMORY_MAX = 5_000; // claves guardadas a la vez

/**
 * Suma un uso a `key` y dice si sigue dentro del límite.
 *
 * Con Redis el conteo es exacto. Sin Redis (o si no responde) se cuenta en la memoria de la
 * función: es aproximado, porque Cloudflare puede tener varias copias abiertas y las reinicia
 * cuando quiere, pero frena el abuso desde una misma conexión.
 */
export async function allowed(redis: RedisCommand | null, key: string, limit: number, seconds: number): Promise<boolean> {
    if (redis) {
        try {
            const count = Number(await redis(['INCR', key]));
            if (count === 1) await redis(['EXPIRE', key, String(seconds)]);
            return count <= limit;
        } catch (err) {
            console.error('[límite] Redis no respondió; se cuenta en memoria', err);
        }
    }
    const now = Date.now();
    const entry = memory.get(key);
    if (entry && entry.until > now) {
        entry.count += 1;
        return entry.count <= limit;
    }
    if (memory.size >= MEMORY_MAX) {
        for (const [k, v] of memory) if (v.until <= now) memory.delete(k);
        // Si todas siguen vigentes, sale la más antigua
        if (memory.size >= MEMORY_MAX) memory.delete(memory.keys().next().value!);
    }
    memory.set(key, { count: 1, until: now + seconds * 1000 });
    return true;
}

/** Descuenta un uso (p. ej. si el correo no salió, para que la persona pueda reintentar). */
export async function refund(redis: RedisCommand | null, key: string): Promise<void> {
    if (redis) await redis(['DECR', key]).catch(() => undefined);
    const entry = memory.get(key);
    if (entry) entry.count -= 1;
}
