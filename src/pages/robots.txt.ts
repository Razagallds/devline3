import { site } from '../config';

/** robots.txt: usa el dominio de src/config.ts para la URL del sitemap. */
export const GET = (): Response =>
    new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site.url}/sitemap.xml\n`, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
