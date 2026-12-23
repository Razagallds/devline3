#!/usr/bin/env python3
"""Convierte el video de las manos del hero en los fotogramas que usa src/scripts/hero-motion.ts.

Uso: python3 tools/build-film.py video.mp4     (necesita ffmpeg, numpy y Pillow)

- Fotogramas opacos y livianos en `d` (escritorio) y `m` (celular): el fondo negro lo quita el navegador
  al dibujarlos (WebGL), con los colores de cada tema.
- `poster-dark.webp` y `poster-light.webp`: primer fotograma ya sin fondo, para mientras carga.
Si cambia el video, usa una carpeta nueva (film3...) para que nadie vea fotogramas viejos de su caché, y ajusta START aquí y FILM (duración y trayectoria de la esfera) en hero-motion.ts.
"""
import glob, os, shutil, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image

START = 1.4                                  # segundos que se saltan al inicio (manos muy separadas)
W, H, FPS = 1440, 810, 16
OUT = os.path.join(os.path.dirname(__file__), '../public/assets/img/hero/film2')
MOBILE = (960, 540)                          # y uno de cada dos fotogramas


def work(job):
    i, f = job
    im = Image.open(f)
    im.save(f'{OUT}/d/{i:03d}.webp', quality=46, method=6)
    if i % 2 == 0: im.resize(MOBILE, Image.LANCZOS).save(f'{OUT}/m/{i // 2:03d}.webp', quality=48, method=6)
    if i > 0: return
    # Misma fórmula que el shader de hero-motion.ts
    a = np.asarray(im).astype(float) / 255
    m, n = a.max(axis=2, keepdims=True), a.min(axis=2, keepdims=True)
    sm = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
    s = np.clip((m - n) / np.maximum(m, 1e-3) * 1.5, 0, 1)
    ink = np.array([.05, .08, .35]) * (1 - s) + (a - n) / np.maximum(m - n, 1e-3) * .75 * s
    for theme, rgb, alpha in (('dark', a / np.maximum(m, 1e-3), np.clip((m - .06) / .94, 0, 1) ** .9), ('light', ink, sm(.05, .95, m))):
        p = Image.fromarray((np.clip(np.dstack([rgb, alpha]), 0, 1) * 255).astype('uint8'), 'RGBA')
        p.save(f'{OUT}/poster-{theme}.webp', quality=70, method=6)


if __name__ == '__main__':
    shutil.rmtree(OUT, ignore_errors=True)
    for s in ('d', 'm'): os.makedirs(f'{OUT}/{s}')
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(START), '-i', sys.argv[1], '-an', '-vf', f'fps={FPS},scale={W}:{H}:flags=lanczos', f'{tmp}/%03d.png'], check=True)
        with Pool() as p: p.map(work, enumerate(sorted(glob.glob(f'{tmp}/*.png'))))
    for s in ('d', 'm'):
        fs = glob.glob(f'{OUT}/{s}/*'); print(s, len(fs), f'{sum(map(os.path.getsize, fs)) / 1e6:.1f} MB')
