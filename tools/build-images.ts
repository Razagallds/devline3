/**
 * Convierte las capturas de proyectos y fotos del equipo a WebP en varios tamaños.
 *
 * Uso:  npm run images -- "C:/Users/user/Desktop/devline2"
 *
 * Para agregar un proyecto nuevo: añade su carpeta a `projects` (origen => slug),
 * vuelve a ejecutar el script y registra el proyecto en src/data/projects.ts.
 */
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public/assets/img');

// carpeta origen en PROYECTOS/ => [slug, anchos]
const projects: Record<string, [slug: string, widths: number[]]> = {
    CCESSALUD: ['ccessalud', [1600, 900]],
    CCESSALUDAPP: ['ccessalud-app', [720, 360]],
    LANCASTER: ['lancaster', [1600, 900]],
    NOVAPOS: ['nova-pos', [1600, 900]],
    PERLITAPE: ['perlita', [1600, 900]],
    RESILAND: ['resiland', [1600, 900]],
};

// foto del equipo => [slug, anchos]
const team: Record<string, [slug: string, widths: number[]]> = {
    'Leandro.png': ['leandro', [800, 400]],
    'Mishal.png': ['mishal', [800, 400]],
    'David.png': ['david', [800, 400]],
};

async function toWebp(file: string, dest: string, width: number, quality = 80): Promise<void> {
    mkdirSync(dirname(dest), { recursive: true });
    // withoutEnlargement: nunca agranda una imagen más pequeña que el ancho pedido
    const info = await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(dest);
    const kb = Math.round(statSync(dest).size / 1024);
    console.log(`${relative(root, dest).padEnd(60)} ${String(info.width).padStart(4)}x${String(info.height).padEnd(4)} ${String(kb).padStart(5)} KB`);
}

const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const src = process.argv[2]?.replace(/[/\\]+$/, '');
if (src) {
    if (!existsSync(src) || !statSync(src).isDirectory()) {
        console.error('Indica la carpeta de origen (la raíz de devline2).');
        process.exit(1);
    }
    for (const [folder, [slug, widths]] of Object.entries(projects)) {
        const dir = join(src, 'PROYECTOS', folder);
        if (!existsSync(dir)) {
            console.warn(`No existe ${dir}, se omite.`);
            continue;
        }
        const files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.png')).sort(naturalSort);
        for (const [i, file] of files.entries()) {
            for (const w of widths) await toWebp(join(dir, file), join(out, 'work', slug, `${i + 1}-${w}.webp`), w);
        }
    }
    for (const [file, [slug, widths]] of Object.entries(team)) {
        for (const w of widths) await toWebp(join(src, 'team', file), join(out, 'team', `${slug}-${w}.webp`), w, 82);
    }
} else {
    console.log('Falta la carpeta de origen.');
}
