"""Writes textures/toon/leaf.png: a toon leaf mask in two flat bands (alpha = the leaf, rgb = the band).

A pointed leaf along +u (tip at the right, the heading of a `stretched` particle; a short stem at the left), its midrib
bent a little. The upper half is white, the lower half a grey of sRGB `--shade`, so a particle colour lands as a lit
and a shaded band split at the midrib: a hard 2-band leaf. Hard edges (4x4 supersampled alpha). Pure Python (zlib +
struct), no AI model.  python tools/textures/leaf.py --size 128 --shade 150
"""
import argparse
import math
import struct
import zlib

BASE, TIP = -0.78, 0.94  # blade ends along x in the -1..1 square


def midrib(x: float) -> float:
    t = (x - BASE) / (TIP - BASE)
    return 0.07 * math.sin(math.pi * t)  # a gentle bend, y up


def half_width(x: float) -> float:
    t = (x - BASE) / (TIP - BASE)
    if t <= 0 or t >= 1:
        return 0.0
    # widest a little behind the middle, a round base and a long pointed tip
    return 0.42 * math.sin(math.pi * t ** 0.8) ** 0.9


def inside(x: float, y: float) -> bool:
    if BASE <= x <= TIP and abs(y - midrib(x)) <= half_width(x):
        return True
    return -0.96 <= x <= BASE + 0.05 and abs(y - midrib(BASE)) <= 0.035  # stem


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--size', type=int, default=128)
    ap.add_argument('--shade', type=int, default=150)
    ap.add_argument('--out', default='textures/toon/leaf.png')
    a = ap.parse_args()
    n, ss = a.size, 4
    rows = b''
    for ty in range(n):
        line = b'\x00'
        for tx in range(n):
            m = 0
            for sy in range(ss):
                for sx in range(ss):
                    px = (tx + (sx + 0.5) / ss) / n * 2 - 1
                    py = 1 - (ty + (sy + 0.5) / ss) / n * 2  # row 0 is the top (v = 1)
                    m += inside(px, py)
            cx = (tx + 0.5) / n * 2 - 1
            cy = 1 - (ty + 0.5) / n * 2
            g = 255 if cy >= midrib(cx) else a.shade
            line += bytes([g, g, g, round(255 * m / (ss * ss))])
        rows += line
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
