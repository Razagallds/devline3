import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from 'image-size';

// Astro empaqueta este módulo al construir, así que la ruta se resuelve desde la raíz del proyecto
const publicDir = join(process.cwd(), 'public');
const cache = new Map<string, { width: number; height: number }>();

/**
 * Dimensiones reales de una imagen de /public (se leen al construir el sitio)
 * para escribir width/height en <img> y evitar saltos de diseño (CLS).
 */
export function imageDims(publicPath: string, fallback: { width: number; height: number }) {
    const cached = cache.get(publicPath);
    if (cached) return cached;
    try {
        const { width, height } = imageSize(readFileSync(join(publicDir, publicPath)));
        const dims = width && height ? { width, height } : fallback;
        cache.set(publicPath, dims);
        return dims;
    } catch {
        return fallback;
    }
}
