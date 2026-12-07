"""Writes textures/toon/bolt_{a,b}_{out,body,core}.png: a toon lightning bolt for a stretched quad (white rgb, alpha mask).

The quad of a stretched particle is `length` long along +u (its head, the particle, at the right) and `width` wide along
v. The bolt is drawn in those world units and mapped to the texture, so it keeps its shape on a quad of
`--length` x `--width` (default 4.5 x 1.0): a zigzag from the sky end (u = 0, thin) to the ground end (u = 1, the
strike point), with a short fork or two. Three masks from one path (wide dark outline, body, thin core) line up on three
same-size particles. Hard edges (2x2 supersampled). Pure Python, seeded, no AI model.
python tools/textures/bolt.py --seed 3 --out textures/toon
"""
import argparse
import math
import random
import struct
import zlib


def zigzag(rng: random.Random, length: float, width: float, n: int) -> list[tuple[float, float, float]]:
    """Polyline (x, y, w) from the sky end x = 0 to the ground end x = length; w is a width scale (thin at the sky).
    Uneven steps; the side flips most of the time, so it reads as a jagged bolt, not a regular spring."""
    cuts = sorted(rng.uniform(0.04, 0.96) for _ in range(n - 1))
    xs = [0.02] + cuts + [0.995]
    pts = []
    y = 0.0
    side = rng.choice([-1, 1])
    for k, f in enumerate(xs):
        if k == len(xs) - 1:
            y = 0.0
        elif k > 0:
            if rng.random() < 0.8:
                side = -side
            y = max(-0.3 * width, min(0.3 * width, y + side * width * rng.uniform(0.1, 0.24)))
        pts.append((length * f, y, 0.5 + 0.5 * f))
    return pts


def fork(rng: random.Random, base, length: float, width: float, toward_ground: bool):
    """A short branch that leaves the bolt at `base`, heads toward the ground and away from the bolt, tapering to a tip."""
    x0, y0, w0 = base
    side = 1 if y0 < 0 else -1
    pts = [(x0, y0, w0 * 0.9)]
    x, y = x0, y0
    for k in range(1, 4):
        x += length * rng.uniform(0.03, 0.06) * (1 if toward_ground else -1)
        y += side * width * rng.uniform(0.08, 0.13)
        pts.append((x, y, w0 * 0.9 * (1 - k / 3.4)))
    return pts


def render(wpx: int, hpx: int, length: float, width: float, paths, radius: float) -> bytearray:
    alpha = bytearray(wpx * hpx)
    ss = 2
    segs = []
    for p in paths:
        for (x1, y1, w1), (x2, y2, w2) in zip(p, p[1:]):
            segs.append((x1, y1, radius * w1, x2, y2, radius * w2))
    for py_ in range(hpx):
        for px_ in range(wpx):
            n = 0
            for sy in range(ss):
                for sx in range(ss):
                    wx = (px_ + (sx + 0.5) / ss) / wpx * length
                    wy = ((py_ + (sy + 0.5) / ss) / hpx - 0.5) * width
                    for x1, y1, r1, x2, y2, r2 in segs:
                        if wx < min(x1, x2) - 0.2 or wx > max(x1, x2) + 0.2:
                            continue
                        dx, dy = x2 - x1, y2 - y1
                        L2 = dx * dx + dy * dy or 1e-9
                        t = max(0.0, min(1.0, ((wx - x1) * dx + (wy - y1) * dy) / L2))
                        qx, qy = x1 + t * dx - wx, y1 + t * dy - wy
                        r = r1 + (r2 - r1) * t
                        if qx * qx + qy * qy <= r * r:
                            n += 1
                            break
            alpha[py_ * wpx + px_] = round(255 * n / (ss * ss))
    return alpha


def write_png(path: str, w: int, h: int, alpha: bytearray) -> None:
    rows = b''.join(b'\x00' + b''.join(bytes([255, 255, 255, alpha[y * w + x]]) for x in range(w)) for y in range(h))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--seed', type=int, default=3)
    ap.add_argument('--length', type=float, default=4.5)
    ap.add_argument('--width', type=float, default=1.0)
    ap.add_argument('--px', type=int, default=1024, help='texture width (along the bolt); height is px / 4')
    ap.add_argument('--out', default='textures/toon')
    a = ap.parse_args()
    rng = random.Random(a.seed)
    wpx, hpx = a.px, a.px // 4
    for name in ('a', 'b'):
        main_path = zigzag(rng, a.length, a.width, 9)
        paths = [main_path, fork(rng, main_path[3], a.length, a.width, True), fork(rng, main_path[6], a.length, a.width, True)]
        for layer, r in (('out', 0.09), ('body', 0.06), ('core', 0.026)):
            write_png(f'{a.out}/bolt_{name}_{layer}.png', wpx, hpx, render(wpx, hpx, a.length, a.width, paths, r))


if __name__ == '__main__':
    main()
