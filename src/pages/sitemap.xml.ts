/** sitemap.xml generado a partir de los datos al construir el sitio: siempre al día. */
import type { APIRoute } from 'astro';
import { projectEntries } from '../data/projects';
import { serviceEntries } from '../data/services';
import { absUrl } from '../lib/urls';

export const GET: APIRoute = () => {
    const urls: [path: string, priority: string][] = [
        ['/', '1.0'],
        ['/servicios', '0.9'],
        ['/portafolio', '0.9'],
        ['/nova-pos', '0.8'],
        ['/nosotros', '0.6'],
        ['/contacto', '0.7'],
        ...serviceEntries.map(([slug]): [string, string] => [`/servicios/${slug}`, '0.8']),
        ...projectEntries.filter(([, p]) => !p.page).map(([slug]): [string, string] => [`/portafolio/${slug}`, '0.7']),
    ];
    const lastmod = new Date().toISOString().slice(0, 10);

    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, priority]) => `  <url>
    <loc>${absUrl(path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
    return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
