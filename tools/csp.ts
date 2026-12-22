/**
 * Content-Security-Policy: al terminar `astro build`, calcula el hash de los scripts en línea de
 * las páginas y escribe la cabecera en dist/_headers (Cloudflare Pages).
 *
 * Así el navegador solo ejecuta los scripts del sitio: si alguien lograra inyectar uno, no corre.
 * Los estilos en línea sí se permiten, porque las animaciones los usan.
 * Si agregas un servicio externo (mapa, video, analítica), añade su dominio en `policy`.
 */
import { createHash } from 'node:crypto';
import { glob, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { site } from '../src/config';

const MAX_LINE = 2_000; // Cloudflare ignora las líneas de _headers más largas

function policy(hashes: string[]): string {
    const ga = site.ga4 !== '';
    return Object.entries({
        'default-src': ["'self'"],
        // static.cloudflareinsights.com: Web Analytics de Cloudflare
        'script-src': ["'self'", ...hashes, 'https://static.cloudflareinsights.com', ...(ga ? ['https://www.googletagmanager.com'] : [])],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:', ...(ga ? ['https://*.google-analytics.com', 'https://www.googletagmanager.com'] : [])],
        'connect-src': ["'self'", 'https://cloudflareinsights.com', ...(ga ? ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com'] : [])],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'self'"],
    }).map(([name, values]) => `${name} ${values.join(' ')}`).join('; ');
}

export function csp(): AstroIntegration {
    return {
        name: 'devline:csp',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const root = fileURLToPath(dir);
                const hashes = new Set<string>();
                for await (const file of glob('**/*.html', { cwd: root })) {
                    const html = await readFile(`${root}/${file}`, 'utf8');
                    for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
                        if (/\ssrc=|ld\+json/.test(attrs!)) continue; // archivos propios y datos, no código en línea
                        hashes.add(`'sha256-${createHash('sha256').update(code!).digest('base64')}'`);
                    }
                }
                const line = `  Content-Security-Policy: ${policy([...hashes].sort())}`;
                if (line.length > MAX_LINE) throw new Error(`La CSP mide ${line.length} caracteres (máximo ${MAX_LINE}): saca scripts en línea a archivos.`);

                const path = `${root}/_headers`;
                const headers = await readFile(path, 'utf8');
                if (!/^\/\*$/m.test(headers)) throw new Error('public/_headers no tiene la regla "/*" donde va la CSP.');
                await writeFile(path, headers.replace(/^\/\*$/m, `/*\n${line}`));
                logger.info(`CSP con ${hashes.size} scripts en línea (${line.length} caracteres)`);
            },
        },
    };
}
