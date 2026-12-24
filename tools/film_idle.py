"""Bucle de espera del hero: los brazos quietos con el plasma ya formado, girando sin fin (lo usa build-film.py).

El video solo tiene un segundo con los brazos casi quietos y el plasma completo, y en medio trae un efecto "glitch".
Aquí se arma un bucle más largo y sin cortes a partir de ese segundo:
1. Cada cuadro se alinea con el de referencia (antebrazos y manos por separado): los brazos quedan firmes.
2. La mediana de todos deja los brazos limpios, sin rayos ni chispas; de cada cuadro solo se toma lo que cambia.
3. El remolino gira 13 grados por cuadro: en 28 cuadros da una vuelta completa y calza con el comienzo.
4. Los rayos y chispas de cada lado saltan entre momentos distintos, con fundidos, para que no se note la repetición.
El primer cuadro del bucle es igual al cuadro REF del video: ahí se detiene la entrada y de ahí sale el scroll.
"""
from multiprocessing import Pool
import cv2
import numpy as np

REF = 156                                    # cuadro (desde 1, a 30 por segundo) donde queda la espera: 5,167 s
CLEAN = [*range(138, 151), *range(154, 169)]  # cuadros con los brazos casi quietos y sin el glitch (151 a 153)
TURN = 28                                    # cuadros por vuelta del remolino
SPIN = 13.0                                  # grados por cuadro
LENGTH = TURN * 3
FADE = 4                                     # cuadros de fundido entre momentos
TOP, W, H = 270, 1920, 810
CX, CY = 960, 0.649 * H                      # centro del remolino
# Zonas donde se siguen los detalles de cada parte rígida
PARTS = {
    'antI': [(0, 840), (560, 850), (560, 1010), (0, 1050)],
    'manI': [(560, 960), (640, 760), (760, 600), (850, 640), (830, 760), (690, 980)],
    'manD': [(1090, 640), (1170, 600), (1290, 760), (1370, 960), (1240, 980), (1110, 760)],
    'antD': [(1390, 850), (1920, 840), (1920, 1050), (1390, 1010)],
}
# Momentos por los que pasan los rayos: (cuadro de inicio, cuántos dura). Cada lado con su orden; suman LENGTH.
# El primero empieza en REF y el último funde con los cuadros previos a REF.
LEFT = [(156, 9), (138, 9), (154, 11), (139, 8), (155, 10), (138, 9), (157, 8), (138, 9), (154, 11)]
RIGHT = [(156, 8), (139, 8), (155, 10), (138, 9), (154, 9), (138, 8), (156, 9), (140, 7), (154, 8), (138, 8)]

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
radius = np.hypot(xx - CX, yy - CY)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def gray(tmp, i):
    c = cv2.imread(f'{tmp}/dark/{i:03d}.png')
    g = c.min(axis=2) * .5 + cv2.cvtColor(c, cv2.COLOR_BGR2GRAY) * .5
    return np.clip((g / 255) ** .6 * 255, 0, 255).astype(np.uint8)


def follow(job):
    """Posición de cada parte de los brazos en los cuadros `order`, siguiendo de uno al siguiente desde REF."""
    tmp, order = job
    ref = gray(tmp, REF)
    points, last, out = {}, {}, {}
    for name, poly in PARTS.items():
        mask = np.zeros_like(ref)
        cv2.fillPoly(mask, [np.array(poly)], 255)
        points[name] = cv2.goodFeaturesToTrack(ref, 700, .005, 5, mask=mask)
        last[name] = np.float32([[1, 0, 0], [0, 1, 0]])
    opt = dict(winSize=(31, 31), maxLevel=2, flags=cv2.OPTFLOW_USE_INITIAL_FLOW)
    for i in order:
        img = gray(tmp, i)
        for name, p in points.items():
            for _ in range(2):  # la segunda pasada parte de la primera estimación
                q, s, _e = cv2.calcOpticalFlowPyrLK(ref, img, p, cv2.transform(p, last[name]).astype(np.float32), **opt)
                b, s2, _e = cv2.calcOpticalFlowPyrLK(img, ref, q, p.copy(), **opt)
                ok = (s[:, 0] == 1) & (s2[:, 0] == 1) & (np.linalg.norm((b - p)[:, 0], axis=1) < .7)
                m, inliers = cv2.estimateAffinePartial2D(p[ok], q[ok], ransacReprojThreshold=1.2, maxIters=5000, confidence=.999)
                k = inliers[:, 0] == 1
                # Solo giro y traslación: los brazos no cambian de tamaño
                a, c = p[ok][k][:, 0], q[ok][k][:, 0]
                u, _s, vt = np.linalg.svd((a - a.mean(0)).T @ (c - c.mean(0)))
                r = (u @ np.diag([1, np.sign(np.linalg.det(u @ vt))]) @ vt).T
                last[name] = np.float32(np.c_[r, c.mean(0) - r @ a.mean(0)])
        out[i] = dict(last)
    return out


def align(job):
    """Lleva un cuadro a la posición de los brazos en REF."""
    tmp, i, parts = job
    d = {name: (m[0, 0] * xx + m[0, 1] * (yy + TOP) + m[0, 2] - xx, m[1, 0] * xx + m[1, 1] * (yy + TOP) + m[1, 2] - (yy + TOP)) for name, m in parts.items()}
    hand_l, hand_r, right = smooth(560, 650, xx), 1 - smooth(1300, 1390, xx), smooth(880, 1040, xx)
    move = [(d['antI'][c] * (1 - hand_l) + d['manI'][c] * hand_l) * (1 - right) + (d['antD'][c] * (1 - hand_r) + d['manD'][c] * hand_r) * right for c in (0, 1)]
    # El remolino ya está en su sitio: no se desplaza
    keep = smooth(100, 125, radius)
    fx, fy = (xx + move[0] * keep).astype(np.float32), (yy + TOP + move[1] * keep).astype(np.float32)
    out = [cv2.remap(cv2.imread(f'{tmp}/{k}/{i:03d}.png', cv2.IMREAD_GRAYSCALE if k == 'a' else cv2.IMREAD_COLOR), fx, fy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for k in ('dark', 'light', 'a')]
    return i, np.dstack(out).astype(np.uint8)


def track(moments):
    """Por cada cuadro del bucle: los momentos que se ven y cuánto pesa cada uno."""
    out = [[] for _ in range(LENGTH)]
    k = 0
    for n, (start, length) in enumerate(moments):
        for j in range(length):
            w = 1.0 if n == 0 or j >= FADE else (j + 1) / (FADE + 1)
            out[k + j].append((start + j, w))
            if w < 1: out[k + j].append((moments[n - 1][0] + moments[n - 1][1] + j, 1 - w))
        k += length
    assert k == LENGTH, k
    # El final funde con lo que viene justo antes de REF, así vuelve al comienzo sin corte
    for j in range(2):
        w = (j + 1) / 3
        out[LENGTH - 2 + j] = [(f, v * (1 - w)) for f, v in out[LENGTH - 2 + j]] + [(REF - 2 + j, w)]
    assert all(f in CLEAN for row in out for f, _ in row), sorted({f for row in out for f, _ in row if f not in CLEAN})
    return out


def rotate(img, degrees):
    return cv2.warpAffine(img, cv2.getRotationMatrix2D((CX, CY), degrees, 1), (W, H), flags=cv2.INTER_CUBIC)


def make(tmp):
    """Escribe los cuadros del bucle como idle_000.png… en las carpetas dark, light y a. Devuelve cuántos son."""
    with Pool() as p:
        parts = {}
        for found in p.map(follow, [(tmp, range(REF, CLEAN[-1] + 1)), (tmp, range(REF - 1, CLEAN[0] - 1, -1))]): parts |= found
        frames = {i: f.astype(np.float32) for i, f in p.map(align, [(tmp, i, parts[i]) for i in CLEAN])}
    plate = np.median(np.stack([f.astype(np.uint8) for f in frames.values()]), axis=0).astype(np.float32)

    def energy(f):
        e = frames[f] - plate
        return e * smooth(10, 26, cv2.GaussianBlur(np.abs(e).max(axis=2), (0, 0), 1.5))[..., None]
    sparks = {f: energy(f) for f in CLEAN}

    def mix(row, k):
        clean = plate + sum(sparks[f] * w for f, w in row)
        near = 1 - smooth(0, 8, min(k, LENGTH - k))  # al comienzo y al final, el cuadro tal cual: calza con el video
        return clean if near <= 0 else clean * (1 - near) + sum(frames[f] * w for f, w in row) * near

    # Remolino: una vuelta. Los cuadros del glitch se rehacen girando los vecinos; en el borde, donde asoman los
    # dedos, solo se funden
    inner = (1 - smooth(104, 118, radius))[..., None]
    turn = {}
    for i in range(REF, REF + TURN):
        f = i if i <= 168 else i - TURN
        if f in frames:
            turn[i - REF] = frames[f]
        else:
            w = (f - 150) / 4
            spun = lambda src, deg: np.dstack([rotate(frames[src][..., c], deg) for c in (slice(0, 3), slice(3, 6), 6)])
            a, b = spun(150, -SPIN * (f - 150)), spun(154, SPIN * (154 - f))
            turn[i - REF] = (a if w < .5 else b) * inner + (frames[150] * (1 - w) + frames[154] * w) * (1 - inner)
    for i, w in ((166, .25), (167, .5), (168, .75)): turn[i - REF] = frames[i] * (1 - w) + frames[i - TURN] * w  # calce de la vuelta

    left, right = track(LEFT), track(RIGHT)
    side = smooth(900, 1020, xx)[..., None]
    ball = (1 - smooth(132, 152, radius))[..., None]
    for k in range(LENGTH):
        out = (mix(left[k], k) * (1 - side) + mix(right[k], k) * side) * (1 - ball) + turn[k % TURN] * ball
        out = np.clip(out + .5, 0, 255).astype(np.uint8)
        full = np.zeros((TOP + H, W, 7), np.uint8)
        full[TOP:] = out
        for name, c in (('dark', slice(0, 3)), ('light', slice(3, 6)), ('a', 6)): cv2.imwrite(f'{tmp}/{name}/idle_{k:03d}.png', full[..., c])
    return LENGTH
