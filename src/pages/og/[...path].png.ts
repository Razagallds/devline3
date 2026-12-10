/**
 * Imágenes para redes sociales: /og/{ruta}.png para cada página (1200x630).
 * La ruta coincide con la de la página, p. ej. /servicios/desarrollo-web -> /og/servicios/desarrollo-web.png
 * (ver ogImageFor en src/lib/seo.ts). Se generan una sola vez, al construir el sitio.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { coverOf, projectEntries } from '../../data/projects';
import { serviceEntries } from '../../data/services';
import { team } from '../../data/team';
import { getPosts } from '../../lib/blog';
import { renderOg, type OgCard } from '../../lib/og';

export const getStaticPaths = (async () => {
    const cards: [path: string, card: OgCard][] = [
        ['servicios', { title: 'Lo que construimos para tu empresa', kicker: 'Servicios' }],
        ...serviceEntries.map(([slug, s]): [string, OgCard] => [`servicios/${slug}`, { title: s.name, kicker: `Servicios · ${s.kicker}` }]),
        ['portafolio', { title: 'Proyectos reales, en producción', kicker: 'Portafolio' }],
        ...projectEntries
            .filter(([, p]) => !p.page)
            .map(([slug, p]): [string, OgCard] => [`portafolio/${slug}`, {
                title: p.name,
                kicker: `Portafolio · ${p.category}`,
                image: `/assets/img/work/${slug}/${coverOf(p)}-${p.widths[0]}.webp`,
                format: p.format,
            }]),
        ['nova-pos', {
            title: 'El punto de venta para negocios peruanos',
            kicker: 'Nova POS · Facturación SUNAT',
            image: '/assets/img/work/nova-pos/1-1600.webp',
        }],
        ['nosotros', { title: 'Tecnología con criterio de negocio', kicker: 'Nosotros' }],
        ['contacto', { title: 'Hablemos de tu proyecto', kicker: 'Contacto' }],
        ...team.map((m): [string, OgCard] => [`equipo/${m.slug}`, { title: m.name, kicker: `Equipo · ${m.role}` }]),
    ];

    const posts = await getPosts();
    if (posts.length) {
        cards.push(['blog', { title: 'Ideas claras sobre software', kicker: 'Blog' }]);
        cards.push(...posts.map((p): [string, OgCard] => [`blog/${p.id}`, { title: p.data.title, kicker: `Blog · ${p.data.tags[0] ?? 'DevLine'}` }]));
    }

    return cards.map(([path, card]) => ({ params: { path }, props: { card } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
    const png = await renderOg((props as { card: OgCard }).card);
    return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
