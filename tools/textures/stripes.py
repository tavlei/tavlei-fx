"""Writes textures/toon/stripes.png: irregular vertical value stripes (rgb = value, no alpha), for toon water sheets.

Columns along u are cut into stripes of random width (`--min`..`--max` of the u range); each stripe takes one of four
linear greys 0.2 / 0.45 / 0.7 / 1.0 (dark, mid, light, highlight) with weights 15 / 50 / 25 / 10 %. With a material
ramp on `luma` and hard-stop stops each grey lands on its own flat band, so a cone or quad gets hard vertical water
stripes; a `distortion` node scrolled along v makes their edges ripple downward. Deterministic for a `--seed`. Pure
Python (zlib + struct), no AI model.  python tools/textures/stripes.py --width 256 --seed 3 --min 0.015 --max 0.055
"""
import argparse
import random
import struct
import zlib


def srgb(linear: float) -> int:
    c = linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, c)) * 255)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--width', type=int, default=256)
    ap.add_argument('--height', type=int, default=8)
    ap.add_argument('--seed', type=int, default=3)
    ap.add_argument('--min', type=float, default=0.008)
    ap.add_argument('--max', type=float, default=0.035)
    ap.add_argument('--out', default='textures/toon/stripes.png')
    a = ap.parse_args()
    rnd = random.Random(a.seed)
    levels, weights = [0.2, 0.45, 0.7, 1.0], [15, 50, 25, 10]
    cols: list[int] = []
    last = None
    while len(cols) < a.width:
        w = max(1, round(rnd.uniform(a.min, a.max) * a.width))
        g = last
        while g == last:
            g = rnd.choices(levels, weights)[0]
        last = g
        cols += [srgb(g)] * w
    cols = cols[: a.width]
    row = b'\x00' + b''.join(bytes([g, g, g]) for g in cols)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', a.width, a.height, 8, 2, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(row * a.height, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
