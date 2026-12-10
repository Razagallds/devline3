/**
 * POST /api/contacto: recibe el formulario de contacto (Vercel Function, Node.js).
 *
 * Responde JSON si el cliente lo pide (fetch desde main.ts) o redirige a
 * /contacto#enviado | #no-enviado cuando el navegador no tiene JavaScript.
 *
 * Variables de entorno (ver .env.example):
 *   RESEND_API_KEY            obligatoria en producción (envío del correo)
 *   CONTACT_TO, CONTACT_FROM  opcionales (por defecto, los de src/config.ts)
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (o KV_REST_API_URL / KV_REST_API_TOKEN)
 *                             opcionales: límite por IP y respaldo de mensajes
 *
 * Los imports llevan extensión .js porque Vercel ejecuta la función como módulo ES.
 */
import { createHash } from 'node:crypto';
import { site } from '../src/config.js';
import { services } from '../src/data/services.js';

const OK_MSG = 'Mensaje enviado. Te responderemos en menos de 24 horas hábiles.';
const RATE_LIMIT = 5; // envíos por hora y por IP

/** Tipos de proyecto válidos: slug => nombre visible. */
const TIPOS: Record<string, string> = {
    ...Object.fromEntries(Object.entries(services).map(([slug, s]) => [slug, s.name])),
    'nova-pos': 'Nova POS',
    otro: 'Otro',
};

function respond(ok: boolean, message: string, status: number, json: boolean): Response {
    if (json) {
        return Response.json(
            { success: ok, message },
            { status, headers: { 'Cache-Control': 'no-store' } },
        );
    }
    return new Response(null, {
        status: 303,
        headers: { Location: `/contacto#${ok ? 'enviado' : 'no-enviado'}` },
    });
}

export function GET(): Response {
    return Response.json(
        { success: false, message: 'Método no permitido.' },
        { status: 405, headers: { Allow: 'POST' } },
    );
}

export async function POST(request: Request): Promise<Response> {
    const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');

    let data: FormData;
    try {
        data = await request.formData();
    } catch {
        return respond(false, 'No pudimos leer el formulario.', 400, wantsJson);
    }

    const field = (key: string, max: number) => String(data.get(key) ?? '').slice(0, max).trim();
    const oneLine = (value: string) => value.replace(/[\r\n\t]+/g, ' ');

    const nombre = oneLine(field('nombre', 100));
    const email = oneLine(field('email', 150));
    const empresa = oneLine(field('empresa', 120));
    const telefono = oneLine(field('telefono', 30));
    const tipo = oneLine(field('tipo', 40));
    const mensaje = field('mensaje', 5000);

    // --- Anti-spam: campo trampa y envíos demasiado rápidos (bots). Se responde "ok" sin enviar.
    const elapsed = Math.floor(Date.now() / 1000) - (Number(data.get('t')) || 0);
    if (field('web', 200) !== '' || elapsed < 3) {
        return respond(true, OK_MSG, 200, wantsJson);
    }

    // --- Validación
    if (nombre === '' || mensaje.length < 10) {
        return respond(false, 'Completa tu nombre y cuéntanos un poco más sobre tu proyecto.', 422, wantsJson);
    }
    if (!isEmail(email)) {
        return respond(false, 'El correo no parece válido. Revísalo, por favor.', 422, wantsJson);
    }
    const tipoNombre = TIPOS[tipo];
    if (!tipoNombre) {
        return respond(false, 'Selecciona el tipo de proyecto.', 422, wantsJson);
    }

    // --- Límite por IP (solo si hay Redis configurado)
    const redis = redisClient();
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0]!.trim() || 'desconocida';
    const rateKey = `contacto:ip:${createHash('sha1').update(ip).digest('hex')}:${Math.floor(Date.now() / 3_600_000)}`;
    if (redis) {
        const count = Number(await redis(['GET', rateKey]).catch(() => 0)) || 0;
        if (count >= RATE_LIMIT) {
            return respond(false, 'Recibimos varios mensajes desde tu conexión. Inténtalo más tarde o escríbenos por WhatsApp.', 429, wantsJson);
        }
    }

    // --- Respaldo (por si el correo falla): Redis si existe; si no, los logs de Vercel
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
        'Nuevo mensaje desde el formulario de dev-line.net',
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

    const sent = await sendMail({
        to: process.env.CONTACT_TO || site.contactTo,
        from: process.env.CONTACT_FROM || site.mailFrom,
        replyTo: `${nombre.replace(/[<>"]/g, '')} <${email}>`,
        subject: `Nuevo contacto web: ${nombre} — ${tipoNombre}`,
        text,
    });

    if (!sent) {
        return respond(false, `No pudimos enviar tu mensaje en este momento. Escríbenos por WhatsApp al ${site.phone}.`, 500, wantsJson);
    }

    // Solo los envíos exitosos cuentan para el límite por IP
    if (redis) {
        await redis(['INCR', rateKey]).catch(() => undefined);
        await redis(['EXPIRE', rateKey, '3600']).catch(() => undefined);
    }

    return respond(true, OK_MSG, 200, wantsJson);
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
async function sendMail(mail: Mail): Promise<boolean> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        if (process.env.VERCEL) {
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

type RedisCommand = (command: string[]) => Promise<unknown>;

/** Cliente mínimo de la API REST de Upstash Redis / Vercel KV, o null si no está configurado. */
function redisClient(): RedisCommand | null {
    const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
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
