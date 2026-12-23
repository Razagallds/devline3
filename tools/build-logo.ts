/**
 * Genera el favicon, los PNG del logo y la imagen para redes de la portada desde src/lib/logo.ts.
 * Uso: npm run logo
 */
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { DARK, LIGHT, logoSvg, symbolInner } from '../src/lib/logo';
import { renderOg } from '../src/lib/og';

const brand = 'public/assets/img/brand';
const png = (svg: string) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 });
/** Logo centrado en un cuadrado. */
const square = async (size: number, width: number, colors: typeof DARK, background: string) =>
    sharp({ create: { width: size, height: size, channels: 4, background } })
        .composite([{ input: await png(logoSvg(colors, width)).toBuffer() }])
        .png({ compressionLevel: 9 });

await writeFile('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${symbolInner('#0db4e6', '#7a5cf6')}</svg>\n`);
await png(logoSvg(LIGHT, 1504)).toFile(`${brand}/devline-logo.png`); // sin fondo, para fondos claros
await png(logoSvg(DARK, 1504)).toFile(`${brand}/devline-logo-light.png`); // sin fondo, para fondos oscuros
await (await square(512, 460, LIGHT, '#ffffff')).toFile(`${brand}/devline-mark.png`); // Google (datos estructurados)
await (await square(180, 158, DARK, '#0e0c1a')).toFile(`${brand}/apple-touch-icon.png`);
await sharp(await renderOg({ title: 'Convertimos ideas en software', kicker: 'Desarrollo de software a medida' }))
    .jpeg({ quality: 88 }).toFile(`${brand}/og-default.jpg`);
