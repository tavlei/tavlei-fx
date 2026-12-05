"""Writes textures/toon/crack_rim.png and crack_core.png: a toon ground crack (white rgb, alpha mask).

Jagged fissures branch out of a small broken core; `rim` is the wide outline, `core` the thin inner fissure, drawn from
the same paths so the two line up on two same-size, same-rotation decals. Hard edges (2x2 supersampled). Pure Python,
seeded, no AI model.  python tools/textures/crack.py --seed 7 --size 256
`--three` writes the hot-crack set (crack_lip, crack_hot_rim, crack_hot_core) instead.  ... --size 512 --three
"""
import argparse
import math
import random
import struct
import zlib


def paths(rng: random.Random) -> list[list[tuple[float, float, float]]]:
    """Polylines of (x, y, width-scale) in the -1..1 square."""
    out = []
    n = 6
    for i in range(n):
        a = 2 * math.pi * (i + rng.uniform(-0.25, 0.25)) / n
        length = rng.uniform(0.62, 0.92)
        pts = [(0.08 * math.cos(a), 0.08 * math.sin(a), 1.0)]
        steps = 7
        x, y = pts[0][0], pts[0][1]
        for k in range(1, steps + 1):
            a2 = a + rng.uniform(-0.65, 0.65)
            seg = length / steps
            x, y = x + seg * math.cos(a2), y + seg * math.sin(a2)
            pts.append((x, y, 1 - k / (steps + 0.6)))
        out.append(pts)
        # one or two forks off the middle of the main fissure
        for _ in range(rng.choice([1, 1, 2])):
            j = rng.randint(1, 3)
            fx, fy, fw = pts[j]
            fa = a + rng.choice([-1, 1]) * rng.uniform(0.5, 0.9)
            fl = rng.uniform(0.2, 0.35)
            fork = [(fx, fy, fw * 0.8)]
            for k in range(1, 4):
                fa2 = fa + rng.uniform(-0.4, 0.4)
                fx, fy = fx + fl / 3 * math.cos(fa2), fy + fl / 3 * math.sin(fa2)
                fork.append((fx, fy, fw * 0.8 * (1 - k / 3.6)))
            out.append(fork)
    return out


def core_poly(rng: random.Random) -> list[tuple[float, float]]:
    return [(math.cos(2 * math.pi * k / 7) * rng.uniform(0.75, 1.15), math.sin(2 * math.pi * k / 7) * rng.uniform(0.75, 1.15)) for k in range(7)]


def inside_poly(px: float, py: float, poly: list[tuple[float, float]], r: float) -> bool:
    c = False
    for i in range(len(poly)):
        x1, y1 = poly[i][0] * r, poly[i][1] * r
        x2, y2 = poly[i - 1][0] * r, poly[i - 1][1] * r
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1:
            c = not c
    return c


def render(size: int, ps, poly, width: float, extra: float, core_r: float) -> bytearray:
    alpha = bytearray(size * size)
    ss = 2
    segs = []
    for p in ps:
        for (x1, y1, w1), (x2, y2, w2) in zip(p, p[1:]):
            segs.append((x1, y1, width * w1 + extra, x2, y2, width * w2 + extra))
    hits = [[0] * size for _ in range(size)]
    for x1, y1, r1, x2, y2, r2 in segs:
        rmax = max(r1, r2)
        lo_x = max(0, int(((min(x1, x2) - rmax) + 1) / 2 * size) - 1)
        hi_x = min(size - 1, int(((max(x1, x2) + rmax) + 1) / 2 * size) + 1)
        lo_y = max(0, int(((min(y1, y2) - rmax) + 1) / 2 * size) - 1)
        hi_y = min(size - 1, int(((max(y1, y2) + rmax) + 1) / 2 * size) + 1)
        dx, dy = x2 - x1, y2 - y1
        L2 = dx * dx + dy * dy or 1e-9
        for ty in range(lo_y, hi_y + 1):
            for tx in range(lo_x, hi_x + 1):
                n = 0
                for sy in range(ss):
                    for sx in range(ss):
                        px = (tx + (sx + 0.5) / ss) / size * 2 - 1
                        py = (ty + (sy + 0.5) / ss) / size * 2 - 1
                        t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / L2))
                        qx, qy = x1 + t * dx - px, y1 + t * dy - py
                        r = r1 + (r2 - r1) * t
                        if qx * qx + qy * qy <= r * r:
                            n += 1
                hits[ty][tx] = max(hits[ty][tx], n)
    for ty in range(size):
        for tx in range(size):
            n = hits[ty][tx]
            if n < ss * ss:
                m = 0
                for sy in range(ss):
                    for sx in range(ss):
                        px = (tx + (sx + 0.5) / ss) / size * 2 - 1
                        py = (ty + (sy + 0.5) / ss) / size * 2 - 1
                        if inside_poly(px, py, poly, core_r):
                            m += 1
                n = max(n, m)
            alpha[ty * size + tx] = round(255 * n / (ss * ss))
    return alpha


def write_png(path: str, size: int, alpha: bytearray) -> None:
    rows = b''.join(b'\x00' + b''.join(bytes([255, 255, 255, alpha[y * size + x]]) for x in range(size)) for y in range(size))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--size', type=int, default=256)
    ap.add_argument('--out', default='textures/toon')
    ap.add_argument('--three', action='store_true',
                    help='write the 3-layer hot-crack set crack_lip/crack_hot_rim/crack_hot_core: a dark lip outline, '
                         'a rim band and a wide bright fissure, same paths')
    a = ap.parse_args()
    rng = random.Random(a.seed)
    ps = paths(rng)
    poly = core_poly(rng)
    if a.three:
        write_png(f'{a.out}/crack_lip.png', a.size, render(a.size, ps, poly, 0.05, 0.05, 0.25))
        write_png(f'{a.out}/crack_hot_rim.png', a.size, render(a.size, ps, poly, 0.045, 0.03, 0.2))
        write_png(f'{a.out}/crack_hot_core.png', a.size, render(a.size, ps, poly, 0.034, 0.011, 0.14))
        return
    write_png(f'{a.out}/crack_rim.png', a.size, render(a.size, ps, poly, 0.045, 0.028, 0.2))
    write_png(f'{a.out}/crack_core.png', a.size, render(a.size, ps, poly, 0.03, 0.004, 0.13))


if __name__ == '__main__':
    main()
