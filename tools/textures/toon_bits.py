"""Writes a toon sprite with baked value bands (a dark outline, a mid band and a pale core; rgb = grey value,
alpha = the shape, 4x4 supersampled edge), the same banding as frost.py.

  --shape jaw   an upper jaw: a crescent arching over the centre with its tips pointing down at the sides, and three
fangs hanging from its inner edge towards the centre. The fangs sit off-centre (x = -0.3, 0.12, 0.52), so the same
sprite turned 180 degrees is the lower jaw and its fangs fall between the upper ones when both sit on one point.
The crescent is cut flat just under its inner edge (y = -0.12), so its ends are blunt stubs at the sides, not tips that
hook past the other jaw.
  --shape burst a jagged bite flash: an irregular nine-point burst ring, points of uneven length and spacing, with a
flat dark disc in the middle (it sits behind the closed jaws, so their mouth stays dark).
  --shape drop  a fat teardrop: a round head at -x and a pointed tail to +x (the factory web renders of a stretched
sprite put the texture's -x ahead, along the flight).
  --shape chip  a chunky angular metal chip: an uneven pentagon with one long point.
The particle colour multiplies the grey, so one pale colour gives rim, body and core. Pure Python, no AI model.
  python tools/textures/toon_bits.py --shape jaw --out textures/toon/bite_jaw.png
  python tools/textures/toon_bits.py --shape chip --out textures/toon/metal_chip.png
  python tools/textures/toon_bits.py --shape burst --mid 0.7 --out textures/toon/bite_burst.png
  python tools/textures/toon_bits.py --shape drop --out textures/toon/bite_drop.png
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
    return max(min(crescent, y + 0.12), fangs)


def any_poly_depth(x: float, y: float, pts: list[tuple[float, float]]) -> float:
    """Signed distance to any simple polygon (> 0 inside), even-odd inside test."""
    d, inside = math.inf, False
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        ex, ey = bx - ax, by - ay
        t = max(0.0, min(1.0, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)))
        d = min(d, math.hypot(x - ax - t * ex, y - ay - t * ey))
        if (ay > y) != (by > y) and x < ax + (y - ay) * ex / ey:
            inside = not inside
    return d if inside else -d


# Burst: [angle deg, tip radius] for each point; valleys sit halfway between at radius 0.6. The middle
# (radius 0.45) is a flat dark disc with no outline of its own: behind the closed jaws it is the dark of the mouth..
BURST_TIPS = [(8, 0.96), (47, 0.7), (83, 0.9), (128, 0.62), (163, 0.95), (205, 0.72), (238, 0.88), (282, 0.66), (318, 0.93)]


def burst_pts() -> list[tuple[float, float]]:
    pts = []
    for i, (a, r) in enumerate(BURST_TIPS):
        b = BURST_TIPS[(i + 1) % len(BURST_TIPS)][0] + (360 if i + 1 == len(BURST_TIPS) else 0)
        v = math.radians((a + b) / 2)
        pts += [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a))), (0.6 * math.cos(v), 0.6 * math.sin(v))]
    return pts


BURST = burst_pts()


def burst_depth(x: float, y: float) -> float:
    return any_poly_depth(x, y, BURST)



# Teardrop: head circle at (-0.4, 0) radius 0.5; the tail is a cone from a point at x = 0.95 that is as wide as the
# head at the head's centre (so its sides run inside the head's tangents and the join has no corner).
def drop_depth(x: float, y: float) -> float:
    x = -x
    hx, r, tx = 0.4, 0.5, -0.95
    head = r - math.hypot(x - hx, y)
    L = hx - tx
    cone = (r * (x - tx) / L - abs(y)) * L / math.hypot(L, r)
    return max(head, cone) if x <= hx else head


CHIP = [(-0.55, -0.5), (0.35, -0.7), (0.8, 0.05), (0.15, 0.75), (-0.7, 0.25)]


def chip_depth(x: float, y: float) -> float:
    return poly_depth(x, y, CHIP)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--shape', choices=['jaw', 'chip', 'burst', 'drop'], required=True)
    ap.add_argument('--size', type=int, default=128)
    ap.add_argument('--outline', type=float, default=0.06)
    ap.add_argument('--mid', type=float, default=0.4)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    depth_of = {'jaw': jaw_depth, 'chip': chip_depth, 'burst': burst_depth, 'drop': drop_depth}[a.shape]
    w_out, w_mid = {'jaw': (0.05, 0.1), 'chip': (0.12, 0.26), 'burst': (0.05, 0.1), 'drop': (0.11, 0.24)}[a.shape]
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
            mouth = a.shape == 'burst' and math.hypot((px + 0.5 - c) / c, (py + 0.5 - c) / c) < 0.45
            g = srgb(a.outline if d < w_out or mouth else a.mid if d < w_mid else 1.0)
            row += bytes([g, g, g, round(cov / (ss * ss) * 255)])
        rows += row
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
