/**
 * Imágenes para redes sociales (1200x630) generadas al construir el sitio.
 * Mismo diseño que public/assets/img/brand/og-default.jpg: papel, retícula,
 * órbitas, logo y título grande; en proyectos se añade una captura real.
 *
 * satori convierte el diseño en SVG (con las tipografías de la marca) y sharp lo pasa a PNG.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { site } from '../config';

const require = createRequire(import.meta.url);
const font = (file: string) => readFileSync(require.resolve(file));

const fonts = [
    { name: 'Jakarta', data: font('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff'), weight: 800 as const },
    { name: 'Jakarta', data: font('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff'), weight: 500 as const },
    { name: 'Mono', data: font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff'), weight: 500 as const },
];

const C = { paper: '#f3f3f0', ink: '#0b0f1a', ink2: '#2b303b', accent: '#2340ff', line: '#a6a6a2', night: '#0e1322' };

export interface OgCard {
    title: string;
    /** Texto pequeño inferior izquierdo (sección o categoría). */
    kicker: string;
    /** Captura opcional, ruta dentro de /public (webp, png o jpg). */
    image?: string;
    /** 'mobile' muestra la captura en un marco de teléfono. */
    format?: 'desktop' | 'mobile';
}

type Node = { type: string; props: Record<string, unknown> };
/** Mini "JSX" para satori sin React. */
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
    type,
    props: { style, children: children.length === 1 ? children[0] : children },
});
const svg = (props: Record<string, unknown>, children: Node[]): Node => ({ type: 'svg', props: { ...props, children } });
const el = (type: string, props: Record<string, unknown>): Node => ({ type, props });

async function screenshot(publicPath: string, width = 620): Promise<string> {
    const png = await sharp(join(process.cwd(), 'public', publicPath)).resize({ width: width * 2, withoutEnlargement: true }).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
}

const mark = (size: number) =>
    svg({ width: size, height: size, viewBox: '0 0 40 40', fill: 'none' }, [
        el('path', { d: 'M20 4.5L35.5 12.25V27.75L20 35.5L4.5 27.75V12.25L20 4.5Z', stroke: C.ink, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }),
        el('path', { d: 'M20 15.5L27.5 19.75V28.25L20 32.5L12.5 28.25V19.75L20 15.5Z', fill: C.accent }),
    ]);

export async function renderOg(card: OgCard): Promise<Buffer> {
    const withImage = Boolean(card.image);
    const title = card.title.replace(/\.$/, '');
    const words = title.split(/\s+/);
    const phone = card.format === 'mobile';
    const long = title.length > (withImage ? 34 : 48);
    const size = withImage ? (long ? 54 : 66) : long ? 74 : 92;

    const tree = h('div', {
        width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden',
        backgroundColor: C.paper, fontFamily: 'Jakarta', color: C.ink,
        backgroundImage: 'linear-gradient(to right, rgba(11,15,26,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,15,26,.05) 1px, transparent 1px)',
        backgroundSize: '200px 157.5px',
    },
        // Órbitas de fondo
        svg({ width: 1200, height: 630, viewBox: '0 0 1200 630', fill: 'none', style: { position: 'absolute', left: 0, top: 0 } }, [
            el('ellipse', { cx: 760, cy: 470, rx: 560, ry: 120, transform: 'rotate(-9 760 470)', stroke: C.line, 'stroke-width': 1 }),
            el('ellipse', { cx: 780, cy: 490, rx: 500, ry: 92, transform: 'rotate(7 780 490)', stroke: '#bcbcb8', 'stroke-width': 1 }),
            el('line', { x1: 1110, y1: 70, x2: 1110, y2: 190, stroke: C.line }),
            el('path', { d: 'M1110 112c.3 7.4 3.6 10.7 11 11-7.4.3-10.7 3.6-11 11-.3-7.4-3.6-10.7-11-11 7.4-.3 10.7-3.6 11-11Z', fill: C.ink }),
        ]),
        // Captura (proyectos)
        ...(card.image && phone
            ? [h('div', {
                position: 'absolute', left: 780, top: 48, width: 300, height: 462, display: 'flex', // termina antes de la fila inferior
                borderRadius: 40, overflow: 'hidden', border: '10px solid #0b0f1a', backgroundColor: C.night,
                boxShadow: '0 30px 60px -20px rgba(11,15,26,.45)',
            }, el('img', { src: await screenshot(card.image, 280), width: 280, style: { width: 280 } }))]
            : []),
        ...(card.image && !phone
            ? [h('div', {
                position: 'absolute', left: 640, top: 150, width: 620, display: 'flex', flexDirection: 'column',
                borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(11,15,26,.24)', backgroundColor: C.night,
                boxShadow: '0 30px 60px -20px rgba(11,15,26,.45)',
            },
                h('div', { display: 'flex', alignItems: 'center', height: 30, paddingLeft: 14, gap: 7 },
                    ...[0, 1, 2].map(() => h('div', { width: 9, height: 9, borderRadius: 9, border: '1px solid rgba(243,243,240,.35)' }))),
                el('img', { src: await screenshot(card.image), width: 620, style: { width: 620 } }),
            )]
            : []),
        // Texto
        h('div', {
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            position: 'absolute', left: 80, right: 80, top: 64, bottom: 56,
        },
            h('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 34, fontWeight: 800, letterSpacing: '-0.035em' },
                mark(46),
                h('div', { display: 'flex' }, 'Dev', h('span', { color: C.accent }, 'Line'))),
            h('div', {
                display: 'flex', flexWrap: 'wrap', maxWidth: withImage ? 520 : 1000,
                columnGap: Math.round(size * 0.24), rowGap: Math.round(size * 0.04),
                fontSize: size, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.045em',
            }, ...words.map((w, i) => i < words.length - 1
                ? h('span', {}, w)
                : h('span', { display: 'flex' }, w, h('span', { color: C.accent }, '.')))),
            h('div', {
                display: 'flex', justifyContent: 'space-between', fontFamily: 'Mono', fontSize: 17,
                letterSpacing: '0.2em', textTransform: 'uppercase', color: C.ink2,
            },
                h('span', {}, card.kicker),
                h('span', {}, new URL(site.url).host)),
        ),
    );

    const svgOut = await satori(tree as never, { width: 1200, height: 630, fonts });
    return sharp(Buffer.from(svgOut)).png({ compressionLevel: 9, palette: !withImage }).toBuffer();
}
