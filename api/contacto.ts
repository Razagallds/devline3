/**
 * POST /api/contacto: recibe el formulario de contacto.
 *
 * Funciona en Cloudflare Pages (functions/api/contacto.ts llama a handlePost con las variables
 * del proyecto) y en Vercel / `npm run dev` (POST lee process.env). Solo usa APIs web estándar
 * (fetch, Request, Response, crypto.subtle), así corre igual en los dos entornos.
 *
 * Responde JSON si el cliente lo pide (fetch desde main.ts) o redirige a
 * /contacto#enviado | #no-enviado cuando el navegador no tiene JavaScript.
 *
 * Variables de entorno (ver .env.example):
 *   RESEND_API_KEY            obligatoria en producción (envío del correo)
 *   CONTACT_TO, CONTACT_FROM  opcionales (por defecto, los de src/config.ts)
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (o KV_REST_API_URL / KV_REST_API_TOKEN)
 *                             opcionales: límite por IP exacto (sin Redis es aproximado) y
 *                             respaldo de mensajes
 *
 * Los imports llevan extensión .js porque Vercel ejecuta la función como módulo ES.
 */
import { site } from '../src/config.js';
import { demoRubros } from '../src/data/demo.js';
import { services } from '../src/data/services.js';
import { allowed, clientIp, isSameOrigin, readBody, refund, type RedisCommand } from '../src/lib/request.js';

const OK_MSG = 'Mensaje enviado. Te responderemos en menos de 24 horas hábiles.';
const DEMO = 'nova-pos-demo';
const OK_DEMO_MSG = 'Solicitud recibida. Te escribimos por WhatsApp en menos de 24 horas hábiles para coordinar tu demo.';
const RATE_LIMIT = 5; // envíos por hora y por IP
const MAX_BODY = 64 * 1024; // bytes del formulario completo

/** Tipos de proyecto válidos: slug => nombre visible. */
const TIPOS: Record<string, string> = {
    ...Object.fromEntries(Object.entries(services).map(([slug, s]) => [slug, s.name])),
    'nova-pos': 'Nova POS',
    [DEMO]: 'Demo gratis de Nova POS',
    otro: 'Otro',
};

/** Página a la que vuelve el navegador sin JavaScript (con #enviado o #no-enviado). */
type Back = { path: string; prefix: string };
const BACK_CONTACT: Back = { path: '/contacto', prefix: '' };
const BACK_DEMO: Back = { path: '/nova-pos', prefix: 'demo-' };

function respond(ok: boolean, message: string, status: number, json: boolean, back: Back = BACK_CONTACT): Response {
    if (json) {
        return Response.json(
            { success: ok, message },
            { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } },
        );
    }
    return new Response(null, {
        status: 303,
        headers: { Location: `${back.path}#${back.prefix}${ok ? 'enviado' : 'no-enviado'}` },
    });
}

export function GET(): Response {
    return Response.json(
        { success: false, message: 'Método no permitido.' },
        { status: 405, headers: { Allow: 'POST' } },
    );
}

/** Variables de entorno: en Cloudflare llegan en el contexto de la función; en Node, process.env. */
export type Env = Record<string, string | undefined>;

export function POST(request: Request): Promise<Response> {
    return handlePost(request, typeof process === 'undefined' ? {} : process.env);
}

export async function handlePost(request: Request, env: Env): Promise<Response> {
    const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');

    // Otro sitio no puede enviar el formulario a nombre de sus visitantes. Sin Origin se acepta:
    // algunos navegadores antiguos no lo mandan al enviar un formulario sin JavaScript.
    if (!isSameOrigin(request, { allowMissing: true })) {
        return respond(false, 'Origen no permitido.', 403, true);
    }

    let data: FormData;
    try {
        const body = await readBody(request, MAX_BODY);
        if (!body) return respond(false, 'El mensaje es demasiado grande.', 413, wantsJson, BACK_CONTACT);
        // Se arma de nuevo con el cuerpo ya medido para que lo interprete el parser estándar
        data = await new Response(body, {
            headers: { 'Content-Type': request.headers.get('content-type') ?? '' },
        }).formData();
    } catch {
        return respond(false, 'No pudimos leer el formulario.', 400, wantsJson, BACK_CONTACT);
    }

    const field = (key: string, max: number) => String(data.get(key) ?? '').slice(0, max).trim();
    const oneLine = (value: string) => value.replace(/[\r\n\t]+/g, ' ');

    const nombre = oneLine(field('nombre', 100));
    const email = oneLine(field('email', 150));
    const empresa = oneLine(field('empresa', 120));
    const telefono = oneLine(field('telefono', 30));
    const tipo = oneLine(field('tipo', 40));
    let mensaje = field('mensaje', 5000);

    const isDemo = tipo === DEMO;
    const back = isDemo ? BACK_DEMO : BACK_CONTACT;
    const okMsg = isDemo ? OK_DEMO_MSG : OK_MSG;
    const fail = (message: string, status: number) => respond(false, message, status, wantsJson, back);

    // --- Anti-spam: campo trampa y envíos demasiado rápidos (bots). Se responde "ok" sin enviar.
    const elapsed = Math.floor(Date.now() / 1000) - (Number(data.get('t')) || 0);
    if (field('web', 200) !== '' || elapsed < 3) {
        return respond(true, okMsg, 200, wantsJson, back);
    }

    // --- Validación
    if (isDemo) {
        // Demo de Nova POS: el teléfono (WhatsApp) es obligatorio y el mensaje, opcional
        const rubro = oneLine(field('rubro', 40));
        const rubroNombre = Object.hasOwn(demoRubros, rubro) ? demoRubros[rubro as keyof typeof demoRubros] : undefined;
        if (nombre === '') return fail('Escribe tu nombre.', 422);
        if (telefono.replace(/\D/g, '').length < 7) return fail('Escribe tu número de WhatsApp para coordinar la demo.', 422);
        if (!rubroNombre) return fail('Selecciona el rubro de tu negocio.', 422);
        mensaje = [`Rubro: ${rubroNombre}`, '', mensaje || '(Sin comentarios adicionales)'].join('\n');
    } else if (nombre === '' || mensaje.length < 10) {
        return fail('Completa tu nombre y cuéntanos un poco más sobre tu proyecto.', 422);
    }
    if (!isEmail(email)) {
        return fail('El correo no parece válido. Revísalo, por favor.', 422);
    }
    // hasOwn: "constructor" y similares existen en todo objeto y no son tipos de proyecto
    const tipoNombre = Object.hasOwn(TIPOS, tipo) ? TIPOS[tipo] : undefined;
    if (!tipoNombre) {
        return fail('Selecciona el tipo de proyecto.', 422);
    }

    // --- Límite por IP
    const redis = redisClient(env);
    const rateKey = `contacto:ip:${await sha1(clientIp(request))}:${Math.floor(Date.now() / 3_600_000)}`;
    if (!(await allowed(redis, rateKey, RATE_LIMIT, 3600))) {
        return fail('Recibimos varios mensajes desde tu conexión. Inténtalo más tarde o escríbenos por WhatsApp.', 429);
    }

    // --- Respaldo (por si el correo falla): Redis si existe; si no, los logs de la función
    const fecha = new Date();
    const record = { nombre, email, empresa, telefono, tipo, mensaje, fecha: fecha.toISOString() };
    if (redis) {
        await redis(['LPUSH', 'contacto:mensajes', JSON.stringify(record)]).catch((err: unknown) =>
            console.error('[contacto] no se pudo guardar el respaldo', err),
        );
    } else {
        console.log('[contacto] mensaje recibido', JSON.stringify(record));
    }

    // --- Correo
    const fechaLima = fecha.toLocaleString('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
    });
    const text = [
        `Nuevo mensaje desde el formulario de ${new URL(site.url).host}`,
        '-'.repeat(48),
        `Nombre:    ${nombre}`,
        `Correo:    ${email}`,
        `Empresa:   ${empresa || '—'}`,
        `Teléfono:  ${telefono || '—'}`,
        `Proyecto:  ${tipoNombre}`,
        `Fecha:     ${fechaLima}`,
        '-'.repeat(48),
        '',
        mensaje,
        '',
    ].join('\n');

    const sent = await sendMail(env, isLocal(request), {
        to: env.CONTACT_TO || site.contactTo,
        from: env.CONTACT_FROM || site.mailFrom,
        replyTo: `${nombre.replace(/[<>"]/g, '')} <${email}>`,
        subject: `Nuevo contacto web: ${nombre} — ${tipoNombre}`,
        text,
    });

    if (!sent) {
        // Solo los envíos exitosos cuentan para el límite por IP
        await refund(redis, rateKey);
        return fail(`No pudimos enviar tu mensaje en este momento. Escríbenos por WhatsApp al ${site.phone}.`, 500);
    }

    return respond(true, okMsg, 200, wantsJson, back);
}

/** SHA-1 en hexadecimal (Web Crypto: existe en Node 18+ y en Cloudflare). La IP no se guarda en claro. */
export async function sha1(value: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Petición a localhost (npm run dev): sin clave de Resend, el correo se muestra en la consola. */
function isLocal(request: Request): boolean {
    return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname);
}

/** Validación de correo práctica (equivalente a lo que acepta un formulario normal). */
function isEmail(value: string): boolean {
    return value.length <= 150 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i.test(value);
}

interface Mail {
    to: string;
    from: string;
    replyTo: string;
    subject: string;
    text: string;
}

/** Envía el correo con la API de Resend (https://resend.com/docs/api-reference/emails/send-email). */
async function sendMail(env: Env, local: boolean, mail: Mail): Promise<boolean> {
    const apiKey = env.RESEND_API_KEY;
    if (!apiKey) {
        if (!local) {
            console.error('[contacto] falta la variable RESEND_API_KEY: el correo no se envió');
            return false;
        }
        // En local, sin clave: se muestra el correo en la consola y se da por enviado
        console.log(`[contacto] (modo local, sin RESEND_API_KEY) correo para ${mail.to}:\n${mail.subject}\n${mail.text}`);
        return true;
    }
    try {
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                from: mail.from,
                to: [mail.to],
                reply_to: mail.replyTo,
                subject: mail.subject,
                text: mail.text,
            }),
        });
        if (!res.ok) {
            console.error(`[contacto] Resend respondió ${res.status}: ${await res.text()}`);
            return false;
        }
        return true;
    } catch (err) {
        console.error('[contacto] error al llamar a Resend', err);
        return false;
    }
}

/** Cliente mínimo de la API REST de Upstash Redis / Vercel KV, o null si no está configurado. */
export function redisClient(env: Env): RedisCommand | null {
    const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
    const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
    if (!url || !token) return null;
    return async (command) => {
        const res = await fetch(url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(command),
        });
        if (!res.ok) throw new Error(`Redis respondió ${res.status}`);
        const { result } = (await res.json()) as { result: unknown };
        return result;
    };
}
