"""Writes textures/toon/shard_{a,b,c}_{out,rim,body}.png: three angular toon shard masks (white rgb, alpha mask) for
camera-facing sprites.

Each shard is a convex polygon with straight, hard edges (a: a skewed triangle, b: an irregular quad, c: a tall
triangle), so a broken body reads as hard chips, not leaves or confetti. Three masks from one polygon line up on three
same-size particles: the full polygon (dark outline), the polygon inset by a thin band (pale rim) and inset by a wider
band (element body), so an effect stacks them as outline / rim / body bands. Edges are hard (4x4 supersampled).
Pure Python, no inputs, no AI model.
python tools/textures/shard_masks.py --out textures/toon
"""
import argparse
import math
import struct
import zlib

# Convex polygons, counter-clockwise, in a -1..1 box (y up).
SHARDS: dict[str, list[tuple[float, float]]] = {
    'a': [(-0.82, -0.66), (0.86, -0.42), (-0.12, 0.86)],
    'b': [(-0.76, -0.58), (0.58, -0.82), (0.82, 0.32), (-0.34, 0.8)],
    'c': [(-0.5, -0.88), (0.66, -0.56), (0.02, 0.9)],
}
# Inset of each band from the polygon edge, in box units: outline, rim, body.
INSETS = {'out': 0.0, 'rim': 0.12, 'body': 0.26}
# The box -1..1 maps to the middle of the texture with this margin factor.
SCALE = 1.0 / 1.08


def inside_depth(px: float, py: float, poly: list[tuple[float, float]]) -> float:
    """Distance from the point to the nearest edge line, positive inside the (convex, CCW) polygon."""
    d = math.inf
    for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
        ex, ey = bx - ax, by - ay
        L = math.hypot(ex, ey)
        d = min(d, (ex * (py - ay) - ey * (px - ax)) / L)
    return d


def mask(poly, inset: float, size: int) -> bytearray:
    out = bytearray(size * size)
    ss = 4
    for y in range(size):
        for x in range(size):
            n = 0
            for sy in range(ss):
                for sx in range(ss):
                    u = ((x + (sx + 0.5) / ss) / size * 2 - 1) / SCALE
                    v = -((y + (sy + 0.5) / ss) / size * 2 - 1) / SCALE
                    if inside_depth(u, v, poly) >= inset:
                        n += 1
            out[y * size + x] = round(255 * n / (ss * ss))
    return out


def write_png(path: str, size: int, alpha: bytearray) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw += bytes((255, 255, 255, alpha[y * size + x]))

    def chunk(tag: bytes, data: bytes) -> bytes:
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='textures/toon')
    ap.add_argument('--size', type=int, default=128)
    a = ap.parse_args()
    for name, poly in SHARDS.items():
        for band, inset in INSETS.items():
            write_png(f'{a.out}/shard_{name}_{band}.png', a.size, mask(poly, inset, a.size))


if __name__ == '__main__':
    main()
