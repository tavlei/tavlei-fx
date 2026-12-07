"""Writes a toon sprite with baked value bands (a dark outline, a mid band and a pale core; rgb = grey value,
alpha = the shape, 4x4 supersampled edge), the same banding as frost.py.

  --shape jaw   an upper jaw: a crescent arching over the centre with its tips pointing down at the sides, and three
fangs hanging from its inner edge towards the centre. The fangs sit off-centre (x = -0.3, 0.12, 0.52), so the same
sprite turned 180 degrees is the lower jaw and its fangs fall between the upper ones when both sit on one point.
  --shape chip  a chunky angular metal chip: an uneven pentagon with one long point.
The particle colour multiplies the grey, so one pale colour gives rim, body and core. Pure Python, no AI model.
  python tools/textures/toon_bits.py --shape jaw --out textures/toon/bite_jaw.png
  python tools/textures/toon_bits.py --shape chip --out textures/toon/metal_chip.png
"""
import argparse
import math
import struct
import zlib


def srgb(linear: float) -> int:
    c = linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, c)) * 255)


def poly_depth(x: float, y: float, pts: list[tuple[float, float]]) -> float:
    """Depth inside a convex counter-clockwise polygon (> 0 inside)."""
    d = math.inf
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        ex, ey = bx - ax, by - ay
        d = min(d, (ex * (y - ay) - ey * (x - ax)) / math.hypot(ex, ey))
    return d


# Crescent: inside circle A, outside circle B (same radius, B lower), so the band is thickest on top and tapers to
# points at the sides.
A = (0.0, -0.16, 0.8)
B = (0.0, -0.5, 0.8)
# Fangs: [x, half width, tip y]; the base sits inside the crescent above its inner edge.
FANGS = [(-0.3, 0.17, -0.16), (0.12, 0.15, -0.12), (0.52, 0.12, -0.08)]


def inner_y(x: float) -> float:
    return B[1] + math.sqrt(max(0.0, B[2] ** 2 - x * x))


def jaw_depth(x: float, y: float) -> float:
    crescent = min(A[2] - math.hypot(x - A[0], y - A[1]), math.hypot(x - B[0], y - B[1]) - B[2])
    fangs = max(
        poly_depth(x, y, [(fx, tip), (fx + hw, inner_y(fx + hw) + 0.08), (fx - hw, inner_y(fx - hw) + 0.08)])
        for fx, hw, tip in FANGS
    )
    return max(crescent, fangs)


CHIP = [(-0.55, -0.5), (0.35, -0.7), (0.8, 0.05), (0.15, 0.75), (-0.7, 0.25)]


def chip_depth(x: float, y: float) -> float:
    return poly_depth(x, y, CHIP)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--shape', choices=['jaw', 'chip'], required=True)
    ap.add_argument('--size', type=int, default=128)
    ap.add_argument('--outline', type=float, default=0.06)
    ap.add_argument('--mid', type=float, default=0.4)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    depth_of = {'jaw': jaw_depth, 'chip': chip_depth}[a.shape]
    w_out, w_mid = {'jaw': (0.05, 0.1), 'chip': (0.12, 0.26)}[a.shape]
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
