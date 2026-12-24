#!/usr/bin/env python3
"""Prepara los videos de los brazos del hero para src/scripts/film-engine.ts.

Uso: python3 tools/build-film.py oscuro.mp4 claro.mp4 transparente.webm   (necesita ffmpeg con libx264, numpy y Pillow)

- oscuro.mp4 va sobre negro puro, claro.mp4 sobre blanco puro y transparente.webm aporta el recorte (alfa).
  Los tres deben ser el mismo video, cuadro por cuadro.
- Cada cuadro guarda el color arriba y el recorte abajo; el navegador los junta al dibujar (WebGL).
- `dark.film`, `light.film` (pantallas grandes) y `dark-m.film`, `light-m.film` (celular y portátiles chicos):
  video H.264 completo a 30 cuadros por segundo, con un cuadro completo cada GOP para poder avanzar y retroceder.
  Formato: 4 bytes con el largo del índice, el índice en JSON y los cuadros comprimidos uno tras otro.
- Carpetas `dark`, `light`, `dark-m`, `light-m`: los mismos cuadros como imágenes, a la mitad de velocidad. Solo se
  usan en navegadores que no permiten decodificar el video cuadro por cuadro (WebCodecs).
- `poster-*.webp`: imagen fija para "reducir movimiento" o sin WebGL. `orb-*.webp`: el remolino, para neutron.ts.
Si cambian los videos, usa una carpeta nueva (film4...) para que nadie vea archivos viejos de su caché, y ajusta
src/scripts/film-config.ts (duración, entrada y trayectoria de la esfera).
"""
import base64, glob, json, os, shutil, struct, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '../public/assets/img/hero/film3')
TOP = 270                                    # filas que se quitan arriba (de 1080): ahí solo hay chispas, bajo el texto
D, M = (1440, 608), (960, 404)               # tamaños; celular usa uno de cada dos fotogramas
END = 7.1                                    # segundo en el que ya no queda nada
POSTER = 4.5
ORB = (6.1667, 960, 800, 210)                # segundo, centro x, centro y, medio lado del remolino ya suelto


GOP = 12
FULL, HALF = ((1920, 810), 23), ((1440, 608), 24)      # tamaño y calidad (menor = mejor)


def stacked(rgb, a, size):
    both = Image.new('RGB', (size[0], size[1] * 2))
    both.paste(rgb.resize(size, Image.LANCZOS), (0, 0))
    both.paste(a.resize(size, Image.LANCZOS).convert('RGB'), (0, size[1]))
    return both


def stack(rgb, a, size, path, q):
    stacked(rgb, a, size).save(path, quality=q, method=6)


def film(job):
    """Codifica un video y lo guarda con su índice."""
    tmp, theme, (size, crf), name = job
    (w, h), mp4, n = size, f'{tmp}/{name}.mp4', int(END * 30) + 1
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h * 2}', '-r', '30', '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-refs', '3', '-crf', str(crf),
        # Sin cuadros B: el orden de los datos es el de los cuadros y el decodificador responde al instante
        '-bf', '0', '-g', str(GOP), '-keyint_min', str(GOP), '-sc_threshold', '0', mp4], stdin=subprocess.PIPE)
    box = (0, TOP, 1920, 1080)
    for i in range(1, n + 1):
        enc.stdin.write(stacked(Image.open(f'{tmp}/{theme}/{i:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{i:03d}.png').convert('L').crop(box), size).tobytes())
    enc.stdin.close()
    if enc.wait(): raise SystemExit('ffmpeg falló')
    rows = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pos,size,flags', '-of', 'csv=p=0', mp4], capture_output=True, text=True, check=True).stdout.split()
    packets = [(int(p), int(s), 'K' in f) for s, p, f in (r.split(',')[:3] for r in rows)]
    assert len(packets) == n and all(k == (i % GOP == 0) for i, (_, _, k) in enumerate(packets))
    data = open(mp4, 'rb').read()
    at = data.index(b'avcC')
    avcc = data[at + 4:at - 4 + struct.unpack('>I', data[at - 4:at])[0]]
    head = json.dumps({'codec': 'avc1.' + avcc[1:4].hex(), 'description': base64.b64encode(avcc).decode(), 'w': w, 'h': h, 'fps': 30, 'gop': GOP, 'sizes': [s for _, s, _ in packets]}, separators=(',', ':')).encode()
    with open(f'{OUT}/{name}.film', 'wb') as o:
        o.write(struct.pack('<I', len(head)) + head)
        for p, size_, _ in packets: o.write(data[p:p + size_])
    print(f'{name}.film', f'{os.path.getsize(f"{OUT}/{name}.film") / 1e6:.1f} MB', flush=True)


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
        with Pool(2) as p: p.map(film, [(tmp, t, q, t + end) for q, end in ((FULL, ''), (HALF, '-m')) for t in ('dark', 'light')], chunksize=1)
        with Pool() as p: p.map(work, [(i, tmp, t) for i in range(int(END * 15) + 1) for t in ('dark', 'light')])
        for t in ('dark', 'light'):
            n = round(POSTER * 30) + 1
            box = (0, TOP, 1920, 1080)
            cutout(Image.open(f'{tmp}/{t}/{n:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{n:03d}.png').convert('L').crop(box), t).save(f'{OUT}/poster-{t}-1920.webp', quality=80, method=6)
            sec, x, y, h = ORB
            n, box = round(sec * 30) + 1, (x - h, y - h, x + h, y + h)
            stack(Image.open(f'{tmp}/{t}/{n:03d}.png').convert('RGB').crop(box), Image.open(f'{tmp}/a/{n:03d}.png').convert('L').crop(box), (2 * h, 2 * h), f'{OUT}/orb-{t}.webp', 80)
    for s in ('dark', 'light', 'dark-m', 'light-m'):
        fs = glob.glob(f'{OUT}/{s}/*'); print(s, len(fs), f'{sum(map(os.path.getsize, fs)) / 1e6:.1f} MB')
