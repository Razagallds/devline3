/**
 * Colecciones de contenido. Cada artículo del blog es un archivo Markdown en
 * src/content/blog/{slug}.md; el nombre del archivo es la URL: /blog/{slug}.
 * Si falta un campo obligatorio o tiene un formato incorrecto, la web no compila.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { team } from './data/team';

const authors = team.map((m) => m.photo) as [string, ...string[]];

const blog = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
    schema: z.object({
        /** Título del artículo (<h1>). */
        title: z.string().min(10),
        /** <title> si el título es largo: máximo 50 caracteres. */
        seoTitle: z.string().max(50).optional(),
        /** Meta descripción, entre 70 y 160 caracteres. */
        description: z.string().min(70).max(160),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        /** Autor: 'leandro' | 'mishal' | 'david' (ver src/data/team.ts). Sin autor = equipo DevLine. */
        author: z.enum(authors).optional(),
        tags: z.array(z.string()).default([]),
        /** Servicios relacionados (slugs de src/data/services.ts) para enlazar al final. */
        services: z.array(z.string()).default([]),
        /** true = solo se ve con `npm run dev`; no se publica. */
        draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
