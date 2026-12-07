"""Writes textures/toon/rune_{dagaz,jera,othala,thurs}_{out,body,core}.png: four bold toon rune glyphs (white rgb,
alpha mask) for camera-facing sprites.

Each glyph is a few straight strokes taken from the Elder Futhark (dagaz: a bow tie between two uprights; jera: two
offset chevrons; othala: a diamond on two legs; thurs: an upright with a triangle on its side), chosen because they do
not read as Latin letters. Three masks from one stroke set (a wide dark outline, the body, a thin core) line up on three
same-size particles, so an effect stacks them as outline / body / core bands. Strokes have round joints and ends; edges
are hard (4x4 supersampled). Pure Python, no inputs, no AI model.
python tools/textures/rune_glyphs.py --out textures/toon
"""
import argparse
import math
import struct
import zlib

# Glyph strokes as polylines in a -1..1 box (y up).
GLYPHS: dict[str, list[list[tuple[float, float]]]] = {
    'dagaz': [[(-0.55, 0.72), (-0.55, -0.72), (0.55, 0.72), (0.55, -0.72), (-0.55, 0.72)]],
    'jera': [[(0.02, 0.82), (-0.5, 0.32), (0.02, -0.18)], [(-0.02, 0.18), (0.5, -0.32), (-0.02, -0.82)]],
    'othala': [[(0.0, 0.8), (0.46, 0.24), (0.0, -0.32), (-0.46, 0.24), (0.0, 0.8)], [(-0.23, -0.04), (-0.52, -0.8)], [(0.23, -0.04), (0.52, -0.8)]],
    'thurs': [[(-0.3, -0.84), (-0.3, 0.84)], [(-0.3, 0.46), (0.38, 0.0), (-0.3, -0.46)]],
}
# Stroke radii in box units: outline, body, core.
RADII = {'out': 0.24, 'body': 0.14, 'core': 0.055}
# The box -1..1 maps to the middle of the texture with this margin factor (the outline must fit inside).
SCALE = 1.0 / 1.16


def seg_dist(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    L = dx * dx + dy * dy
    t = 0.0 if L == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def mask(strokes, radius: float, size: int) -> bytearray:
    segs = [(a, b) for line in strokes for a, b in zip(line, line[1:])]
    out = bytearray(size * size)
    ss = 4
    for y in range(size):
        for x in range(size):
            n = 0
            for sy in range(ss):
                for sx in range(ss):
                    u = ((x + (sx + 0.5) / ss) / size * 2 - 1) / SCALE
                    v = -((y + (sy + 0.5) / ss) / size * 2 - 1) / SCALE
                    if any(seg_dist(u, v, a[0], a[1], b[0], b[1]) <= radius for a, b in segs):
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
    for name, strokes in GLYPHS.items():
        for band, r in RADII.items():
            write_png(f'{a.out}/rune_{name}_{band}.png', a.size, mask(strokes, r, a.size))


if __name__ == '__main__':
    main()
