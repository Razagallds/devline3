import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Artículos publicados, del más reciente al más antiguo. En `npm run dev` incluye borradores. */
export async function getPosts(): Promise<Post[]> {
    const posts = await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft);
    return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** Minutos de lectura aproximados (200 palabras por minuto). */
export function readingTime(post: Post): number {
    const words = (post.body ?? '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
}

const dateFmt = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (d: Date): string => dateFmt.format(d);
export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);
