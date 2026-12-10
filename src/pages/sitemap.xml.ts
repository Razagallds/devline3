/** sitemap.xml generado a partir de los datos al construir el sitio: siempre al día. */
import type { APIRoute } from 'astro';
import { projectEntries } from '../data/projects';
import { serviceEntries } from '../data/services';
import { memberPath, team } from '../data/team';
import { getPosts, isoDate } from '../lib/blog';
import { absUrl } from '../lib/urls';

export const GET: APIRoute = async () => {
    const lastmod = new Date().toISOString().slice(0, 10);
    const posts = (await getPosts()).filter((p) => !p.data.draft);
    const urls: [path: string, priority: string, lastmod?: string][] = [
        ['/', '1.0'],
        ['/servicios', '0.9'],
        ['/portafolio', '0.9'],
        ['/nova-pos', '0.8'],
        ['/nosotros', '0.6'],
        ['/contacto', '0.7'],
        ...team.map((m): [string, string] => [memberPath(m), '0.5']),
        ...serviceEntries.map(([slug]): [string, string] => [`/servicios/${slug}`, '0.8']),
        ...projectEntries.filter(([, p]) => !p.page).map(([slug]): [string, string] => [`/portafolio/${slug}`, '0.7']),
        ...(posts.length ? [['/blog', '0.6'] as [string, string]] : []),
        // Los artículos usan su propia fecha de actualización
        ...posts.map((p): [string, string, string] => [`/blog/${p.id}`, '0.6', isoDate(p.data.updatedDate ?? p.data.pubDate)]),
    ];

    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, priority, date]) => `  <url>
    <loc>${absUrl(path)}</loc>
    <lastmod>${date ?? lastmod}</lastmod>
    <priority>${priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
    return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
