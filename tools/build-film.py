#!/usr/bin/env python3
"""Convierte los videos de los brazos del hero en los fotogramas que usa src/scripts/hero-motion.ts.

Uso: python3 tools/build-film.py oscuro.mp4 claro.mp4 transparente.webm   (necesita ffmpeg, numpy y Pillow)

- oscuro.mp4 va sobre negro puro, claro.mp4 sobre blanco puro y transparente.webm aporta el recorte (alfa).
  Los tres deben ser el mismo video, cuadro por cuadro.
- Cada fotograma guarda el color arriba y el recorte abajo, en una sola imagen opaca y liviana; el navegador
  los junta al dibujar (WebGL). Carpetas: `dark` y `light` (escritorio), `dark-m` y `light-m` (celular).
- `poster-*.webp`: imagen fija para "reducir movimiento" o sin WebGL. `orb-*.webp`: el remolino, para neutron.ts.
Si cambian los videos, usa una carpeta nueva (film4...) para que nadie vea fotogramas viejos de su caché, y ajusta
FILM (duración y trayectoria de la esfera) en hero-motion.ts.
"""
import glob, os, shutil, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '../public/assets/img/hero/film3')
TOP = 270                                    # filas que se quitan arriba (de 1080): ahí solo hay chispas, bajo el texto
D, M = (1440, 608), (960, 404)               # tamaños; celular usa uno de cada dos fotogramas
END = 7.1                                    # segundo en el que ya no queda nada
POSTER = 4.5
ORB = (6.1667, 960, 800, 210)                # segundo, centro x, centro y, medio lado del remolino ya suelto


def stack(rgb, a, size, path, q):
    both = Image.new('RGB', (size[0], size[1] * 2))
    both.paste(rgb.resize(size, Image.LANCZOS), (0, 0))
    both.paste(a.resize(size, Image.LANCZOS).convert('RGB'), (0, size[1]))
    both.save(path, quality=q, method=6)


def work(job):
    i, tmp, theme = job
    n = i * 2 + 1                            # 30 fps -> 15 fps
    box = (0, TOP, 1920, 1080)
    rgb, a = Image.open(f'{tmp}/{theme}/{n:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{n:03d}.png').convert('L').crop(box)
    stack(rgb, a, D, f'{OUT}/{theme}/{i:03d}.webp', 56)
    if i % 2 == 0: stack(rgb, a, M, f'{OUT}/{theme}-m/{i // 2:03d}.webp', 56)


def cutout(rgb, a, theme):
    """Color sin el fondo negro o blanco (alfa normal, no premultiplicado)."""
    c, al = np.asarray(rgb).astype(float) / 255, np.asarray(a).astype(float)[..., None] / 255
    p = np.clip(c - (1 - al) if theme == 'light' else c, 0, al) / np.maximum(al, 1e-3)
    return Image.fromarray((np.dstack([p, al]) * 255).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    dark, light, alpha = sys.argv[1:4]
    shutil.rmtree(OUT, ignore_errors=True)
    for s in ('dark', 'light', 'dark-m', 'light-m'): os.makedirs(f'{OUT}/{s}')
    with tempfile.TemporaryDirectory() as tmp:
        for name, args in (('dark', ['-i', dark]), ('light', ['-i', light]), ('a', ['-c:v', 'libvpx-vp9', '-i', alpha])):
            os.makedirs(f'{tmp}/{name}')
            subprocess.run(['ffmpeg', '-v', 'error', *args, '-an', '-t', str(END + .1), '-vf', 'fps=30' + (',format=rgba,alphaextract' if name == 'a' else ''), f'{tmp}/{name}/%03d.png'], check=True)
        with Pool() as p: p.map(work, [(i, tmp, t) for i in range(int(END * 15) + 1) for t in ('dark', 'light')])
        for t in ('dark', 'light'):
            n = round(POSTER * 30) + 1
            box = (0, TOP, 1920, 1080)
            cutout(Image.open(f'{tmp}/{t}/{n:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{n:03d}.png').convert('L').crop(box), t).resize(D, Image.LANCZOS).save(f'{OUT}/poster-{t}.webp', quality=78, method=6)
            sec, x, y, h = ORB
            n, box = round(sec * 30) + 1, (x - h, y - h, x + h, y + h)
            stack(Image.open(f'{tmp}/{t}/{n:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{n:03d}.png').convert('L').crop(box), (2 * h, 2 * h), f'{OUT}/orb-{t}.webp', 80)
    for s in ('dark', 'light', 'dark-m', 'light-m'):
        fs = glob.glob(f'{OUT}/{s}/*'); print(s, len(fs), f'{sum(map(os.path.getsize, fs)) / 1e6:.1f} MB')
