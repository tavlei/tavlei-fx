"""Writes a toon frost sprite with baked value bands: a dark outline, a mid band and a pale core (rgb = grey value,
alpha = the shape, 4x4 supersampled edge).

  --shape flake  a six-armed snowflake (hexagonal: six arms with a pair of side twigs each, round a small hexagon).
  --shape puff   a frost puff: a union of overlapping round lobes.
  --shape shard  an ice shard standing up: a tall pointed crystal with a smaller one leaning on each side.

The grey steps by distance from the shape's edge: `--outline` (linear) near the edge, `--mid` in a band inside it, 1
in the core. The particle colour multiplies it, so one pale element colour gives a dark rim, a mid body and a pale core
in every element, and the sprite reads on dark and light ground. Pure Python (zlib + struct), no AI model.
  python tools/textures/frost.py --shape flake --out textures/toon/frost_flake.png
  python tools/textures/frost.py --shape puff --out textures/toon/frost_puff.png
  python tools/textures/frost.py --shape shard --out textures/toon/frost_shard.png
"""
import argparse
import math
import struct
import zlib


def srgb(linear: float) -> int:
    c = linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, c)) * 255)


def seg_dist(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def flake_depth(x: float, y: float) -> float:
    """Depth inside the snowflake (> 0 inside), in units of the half-size."""
    segs = []
    for k in range(6):
        a = math.pi / 2 + k * math.pi / 3
        ca, sa = math.cos(a), math.sin(a)
        segs.append((0, 0, 0.9 * ca, 0.9 * sa, 0.11))
        for t, length in ((0.45, 0.3), (0.68, 0.2)):
            bx, by = t * ca, t * sa
            for s in (-1, 1):
                b = a + s * math.pi / 3
                segs.append((bx, by, bx + length * math.cos(b), by + length * math.sin(b), 0.08))
    depth = max(w - seg_dist(x, y, ax, ay, bx, by) for ax, ay, bx, by, w in segs)
    # A solid hexagon at the centre.
    r = 0.24
    hexd = min(r * math.sqrt(3) / 2 - abs(x * math.cos(k * math.pi / 3) + y * math.sin(k * math.pi / 3)) for k in range(3))
    return max(depth, hexd)


LOBES = [(0.0, 0.12, 0.5), (-0.42, -0.08, 0.38), (0.42, -0.1, 0.4), (-0.18, -0.38, 0.36), (0.22, -0.4, 0.34), (0.05, 0.5, 0.32)]


def puff_depth(x: float, y: float) -> float:
    return max(r - math.hypot(x - cx, y - cy) for cx, cy, r in LOBES)


def poly_depth(x: float, y: float, pts: list[tuple[float, float]]) -> float:
    """Depth inside a convex counter-clockwise polygon (> 0 inside)."""
    d = math.inf
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        ex, ey = bx - ax, by - ay
        d = min(d, (ex * (y - ay) - ey * (x - ax)) / math.hypot(ex, ey))
    return d


SHARDS = [
    [(-0.16, -0.95), (0.16, -0.95), (0.2, 0.3), (0.0, 0.95), (-0.2, 0.3)],
    [(-0.62, -0.95), (-0.3, -0.95), (-0.3, -0.2), (-0.58, 0.25), (-0.68, -0.25)],
    [(0.3, -0.95), (0.6, -0.95), (0.66, -0.35), (0.52, 0.1), (0.3, -0.3)],
]


def shard_depth(x: float, y: float) -> float:
    return max(poly_depth(x, y, p) for p in SHARDS)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--shape', choices=['flake', 'puff', 'shard'], required=True)
    ap.add_argument('--size', type=int, default=128)
    ap.add_argument('--outline', type=float, default=0.06)
    ap.add_argument('--mid', type=float, default=0.4)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    depth_of = {'flake': flake_depth, 'puff': puff_depth, 'shard': shard_depth}[a.shape]
    # Band widths (half-size units): outline, then mid band.
    w_out, w_mid = {'flake': (0.035, 0.07), 'puff': (0.06, 0.12), 'shard': (0.045, 0.1)}[a.shape]
    n, ss, c = a.size, 4, a.size / 2
    rows = b''
    for py in range(n):
        row = b'\x00'
        for px in range(n):
            cov = 0
            for j in range(ss):
                for i in range(ss):
                    cov += depth_of((px + (i + 0.5) / ss - c) / c, -(py + (j + 0.5) / ss - c) / c) > 0
            d = depth_of((px + 0.5 - c) / c, -(py + 0.5 - c) / c)
            g = srgb(a.outline if d < w_out else a.mid if d < w_mid else 1.0)
            row += bytes([g, g, g, round(cov / (ss * ss) * 255)])
        rows += row
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
