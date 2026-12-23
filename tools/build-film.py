#!/usr/bin/env python3
"""Convierte el video de las manos del hero en los fotogramas que usa src/scripts/hero-motion.ts.

Uso: python3 tools/build-film.py video.mp4     (necesita ffmpeg, numpy y Pillow)

- Fotogramas opacos y livianos en `d` (escritorio) y `m` (celular): el fondo negro lo quita el navegador
  al dibujarlos (WebGL), con los colores de cada tema.
- `poster-dark.webp` y `poster-light.webp`: primer fotograma ya sin fondo, para mientras carga.
- Estabiliza: en el video las manos suben al comienzo; aquí la energía queda siempre al 60 % del alto.
Si cambia la duración del video, actualiza SETS en hero-motion.ts.
"""
import glob, os, shutil, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image

W, H, FPS, CENTER = 1440, 810, 12, 0.6
OUT = os.path.join(os.path.dirname(__file__), '../public/assets/img/hero/film')
MOBILE = (960, 540)      # y uno de cada dos fotogramas


def center(f):
    """Altura del punto más brillante entre los dedos."""
    a = np.asarray(Image.open(f)).astype(float)[:, W // 2 - 30:W // 2 + 30].min(axis=2)
    w = (np.clip(a - 60, 0, None) ** 2).sum(axis=1)
    return float((w * np.arange(H)).sum() / w.sum()) if w.sum() > 1e4 else np.nan


def work(job):
    i, f, dy = job
    a = np.asarray(Image.open(f)).astype(float) / 255
    a = a * np.clip((H - np.arange(H)) / (H * .05), 0, 1)[:, None, None]   # el borde inferior se desvanece
    dy = int(round(dy))
    if dy: a = np.vstack([a[dy:], np.zeros((dy, W, 3))])
    im = Image.fromarray((a * 255).astype('uint8'))
    im.save(f'{OUT}/d/{i:03d}.webp', quality=54, method=6)
    if i % 2 == 0: im.resize(MOBILE, Image.LANCZOS).save(f'{OUT}/m/{i // 2:03d}.webp', quality=52, method=6)
    if i > 0: return
    # Misma fórmula que el shader de hero-motion.ts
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
        subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-an', '-vf', f'fps={FPS},scale={W}:{H}:flags=lanczos', f'{tmp}/%03d.png'], check=True)
        files = sorted(glob.glob(f'{tmp}/*.png'))
        with Pool() as p:
            ys = np.array(p.map(center, files))
            ok = ~np.isnan(ys)
            ys = np.interp(np.arange(len(ys)), np.flatnonzero(ok), ys[ok])
            ys = np.convolve(np.pad(ys, 3, 'edge'), np.ones(7) / 7, 'valid')
            rest = np.argmax(ys <= H * CENTER + 1)                         # desde aquí la cámara ya no se mueve
            dy = np.where(np.arange(len(ys)) < rest, np.clip(ys - H * CENTER, 0, None), 0)
            p.map(work, [(i, f, d) for i, (f, d) in enumerate(zip(files, dy))])
    for s in ('d', 'm'):
        fs = glob.glob(f'{OUT}/{s}/*'); print(s, len(fs), f'{sum(map(os.path.getsize, fs)) / 1e6:.1f} MB')
