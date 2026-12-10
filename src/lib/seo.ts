/**
 * SEO: datos de cada página y nodos JSON-LD (Schema.org).
 *
 * Cada página pasa un objeto `PageMeta` al layout:
 *   title        sin " | DevLine" (vacío = título de la portada)
 *   description  entre 120 y 160 caracteres
 *   path         ruta canónica, p. ej. '/servicios'
 *   image        imagen para redes (opcional)
 *   breadcrumbs  [['Servicios', '/servicios']] (opcional)
 *   schema       nodos JSON-LD extra (opcional)
 *   noindex      true en páginas que no deben indexarse (opcional)
 */
import { site } from '../config';
import { memberPath, memberSameAs, team, type Member } from '../data/team';
import { absUrl } from './urls';

export type JsonLd = Record<string, unknown>;
export type Crumb = [label: string, path: string];

export interface PageMeta {
    title?: string;
    description?: string;
    path: string;
    image?: string;
    ogType?: 'website' | 'article';
    breadcrumbs?: Crumb[];
    schema?: JsonLd[];
    noindex?: boolean;
    bodyClass?: string;
    /** Artículos: fechas de publicación y actualización (og:article). */
    published?: Date;
    modified?: Date;
}

/**
 * Imagen para redes de una página: la indicada, la generada en /og/{ruta}.png
 * (ver src/pages/og/[...path].png.ts) o la imagen por defecto en la portada y la 404.
 */
export function ogImageFor(page: PageMeta): string {
    if (page.image) return page.image;
    if (page.path === '/' || page.noindex) return site.ogImage;
    return `/og${page.path}.png`;
}

export const orgId = `${site.url}/#organization`;

/** Nodo Organization reutilizado por todas las páginas. */
export function schemaOrganization(): JsonLd {
    return {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': orgId,
        name: site.name,
        url: `${site.url}/`,
        logo: absUrl('/assets/img/brand/devline-mark.png'),
        image: absUrl(site.ogImage),
        description: site.description,
        email: site.email,
        telephone: site.phoneE164,
        address: {
            '@type': 'PostalAddress',
            addressLocality: site.city,
            addressCountry: site.country,
        },
        areaServed: [
            { '@type': 'Country', name: 'Perú' },
            { '@type': 'Place', name: 'Latinoamérica' },
        ],
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'sales',
            telephone: site.phoneE164,
            email: site.email,
            availableLanguage: ['es'],
        },
        sameAs: Object.values(site.social),
        employee: team.map((m) => ({ '@id': personId(m) })),
    };
}

/** @id de una persona del equipo: su nodo completo está en /equipo/{slug}. */
export const personId = (m: Member): string => `${absUrl(memberPath(m))}#person`;

/** Nodo Person de un miembro del equipo (perfiles, /nosotros y autores del blog). */
export function schemaPerson(m: Member): JsonLd {
    const sameAs = memberSameAs(m);
    return {
        '@type': 'Person',
        '@id': personId(m),
        name: m.name,
        alternateName: m.short,
        jobTitle: m.role,
        description: m.bio[0],
        url: absUrl(memberPath(m)),
        image: absUrl(`/assets/img/team/${m.photo}-800.webp`),
        worksFor: { '@id': orgId },
        knowsAbout: m.skills,
        address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.country },
        ...(sameAs.length ? { sameAs } : {}),
    };
}

export function schemaBreadcrumbs(crumbs: Crumb[]): JsonLd {
    const items: Crumb[] = [['Inicio', '/'], ...crumbs];
    return {
        '@type': 'BreadcrumbList',
        itemListElement: items.map(([name, path], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            item: absUrl(path),
        })),
    };
}

/** Título completo de la página (<title>, og:title). */
export function fullTitle(page: PageMeta): string {
    return page.title ? `${page.title} | ${site.name}` : `${site.name} — ${site.tagline}`;
}

/** Grafo JSON-LD completo de una página, serializado de forma segura para <script>. */
export function jsonLdFor(page: PageMeta): string {
    const canonical = absUrl(page.path);
    const graph: JsonLd[] = [
        schemaOrganization(),
        {
            '@type': 'WebSite',
            '@id': `${site.url}/#website`,
            url: `${site.url}/`,
            name: site.name,
            inLanguage: 'es-PE',
            publisher: { '@id': orgId },
        },
        {
            '@type': 'WebPage',
            '@id': `${canonical}#webpage`,
            url: canonical,
            name: fullTitle(page),
            description: page.description ?? site.description,
            inLanguage: 'es-PE',
            isPartOf: { '@id': `${site.url}/#website` },
            about: { '@id': orgId },
        },
    ];
    if (page.breadcrumbs?.length) graph.push(schemaBreadcrumbs(page.breadcrumbs));
    graph.push(...(page.schema ?? []));

    // Igual que JSON_HEX_TAG en PHP: evita que un "</script>" en los datos cierre la etiqueta
    return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e');
}
