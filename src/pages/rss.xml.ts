/** Feed RSS del blog: /rss.xml */
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../config';
import { getPosts } from '../lib/blog';

export const GET: APIRoute = async () => {
    const posts = (await getPosts()).filter((p) => !p.data.draft);
    return rss({
        title: `Blog de ${site.name}`,
        description: 'Guías prácticas sobre páginas web, sistemas a medida y aplicaciones para empresas en Perú.',
        site: site.url,
        trailingSlash: false, // el sitio usa URLs sin barra final
        customData: '<language>es-pe</language>',
        items: posts.map((p) => ({
            title: p.data.title,
            description: p.data.description,
            pubDate: p.data.pubDate,
            link: `/blog/${p.id}`,
            categories: p.data.tags,
        })),
    });
};
