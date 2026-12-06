"""Writes textures/toon/orb.png: a hard-edged disc whose grey falls off from the centre (alpha = the disc, rgb = value).

Alpha is a hard disc of radius `--radius` (4x4 supersampled edge). Inside it the grey is linear luma 1 - r / radius
(sRGB-encoded), white at the centre and black at the rim. With a material ramp on `luma` and hard-stop stops, the
ramp cuts the disc into flat concentric bands with no soft fringe: a toon orb with a dark outline that reads on dark
and light backgrounds. Pure Python (zlib + struct), no AI model.  python tools/textures/orb.py --size 128 --radius 0.92

With `--halo R --halo-alpha A` the disc of `--radius` becomes the body (its grey runs from 1 at the centre down to
`--body-min` at its rim) inside a hard halo ring out to radius R, grey 0 and alpha A: the ramp's first band colours the
halo, so the orb and its glow are one sprite and move as one.
  python tools/textures/orb.py --radius 0.55 --body-min 0.25 --halo 0.88 --halo-alpha 0.38 --out textures/toon/orb_halo.png
"""
import argparse
import math
import struct
import zlib


def srgb(linear: float) -> int:
    c = linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, c)) * 255)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--size', type=int, default=128)
    ap.add_argument('--radius', type=float, default=0.92)
    ap.add_argument('--body-min', type=float, default=0.0)
    ap.add_argument('--halo', type=float, default=0.0)
    ap.add_argument('--halo-alpha', type=float, default=0.4)
    ap.add_argument('--out', default='textures/toon/orb.png')
    a = ap.parse_args()
    n, ss, c = a.size, 4, a.size / 2
    rows = b''
    for y in range(n):
        row = b'\x00'
        for x in range(n):
            cov = 0.0
            for j in range(ss):
                for i in range(ss):
                    px = (x + (i + 0.5) / ss - c) / c
                    py = (y + (j + 0.5) / ss - c) / c
                    d2 = px * px + py * py
                    cov += 1.0 if d2 <= a.radius * a.radius else a.halo_alpha if d2 <= a.halo * a.halo else 0.0
            r = math.hypot(x + 0.5 - c, y + 0.5 - c) / c
            g = srgb(a.body_min + (1 - a.body_min) * max(0.0, 1 - r / a.radius) if r <= a.radius else 0.0)
            row += bytes([g, g, g, round(cov / (ss * ss) * 255)])
        rows += row
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
