"""Writes the toon light-column strips for cone meshes (cone uv: u around, v up).

`--mode solid` (textures/toon/pillar_solid.png): opaque white; a cone drawn with it is one flat band.
`--mode crown` (textures/toon/pillar_crown.png): a `--cols` x `--rows` flipbook (one row by default) of hard
flame-tongue masks (alpha 0 or 1, no soft steps). Every `--tooth` texels of u one tongue tapers to a point that leans a little left or right; its tip
is short or long (two lengths, picked per tongue and frame) above a base line that waves gently around the cylinder.
Played on twos, the crown flickers up and down. Pure Python (zlib + struct), no AI model.
  python tools/textures/pillar_band.py --mode solid
  python tools/textures/pillar_band.py --mode crown --seed 5
"""
import argparse
import math
import struct
import zlib


def hash32(*xs: int) -> int:
    k = 0x811C9DC5
    for x in xs:
        k = ((k ^ (x & 0xFFFFFFFF)) * 0x01000193) & 0xFFFFFFFF
    k ^= k >> 15
    k = (k * 0x2C1B3C6D) & 0xFFFFFFFF
    return k ^ (k >> 12)


def write_png(out: str, w: int, h: int, rgba: bytes) -> None:
    rows = b''.join(b'\x00' + rgba[y * w * 4:(y + 1) * w * 4] for y in range(h))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(out, 'wb') as f:
        f.write(png)


def crown(a: argparse.Namespace) -> tuple[int, int, bytes]:
    fw, fh = 256, 128  # one frame: u around the cylinder, v up
    w, h = fw * a.cols, fh * a.rows
    px = bytearray(w * h * 4)
    for f in range(a.cols * a.rows):
        ox, oy = (f % a.cols) * fw, (f // a.cols) * fh  # frame 0 top-left, row-major
        phase = hash32(a.seed, f, 99) / 0xFFFFFFFF * 2 * math.pi
        for x in range(fw):
            u = (x + 0.5) / fw
            t = x // a.tooth
            frac = ((x % a.tooth) + 0.5) / a.tooth
            base = a.base + 0.05 * math.sin(2 * math.pi * 2 * u + phase)
            tip = a.long if hash32(a.seed, f, t) & 0x100 else a.short
            peak = 0.5 + ((hash32(a.seed, f, t, 7) & 0xFF) / 255 - 0.5) * 0.4
            shape = frac / peak if frac < peak else (1 - frac) / (1 - peak)
            top = base + tip * shape
            for y in range(fh):
                v = 1 - (y + 0.5) / fh  # row 0 is the top (v = 1)
                i = ((oy + y) * w + ox + x) * 4
                clear = y < 2  # top rows stay empty: filtering at v = 1 must not pull in a solid row (a ring on top)
                px[i:i + 4] = bytes([255, 255, 255, 255 if v < top and not clear else 0])
    return w, h, bytes(px)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--mode', choices=['solid', 'crown'], default='solid')
    ap.add_argument('--seed', type=int, default=5)
    ap.add_argument('--cols', type=int, default=4)
    ap.add_argument('--rows', type=int, default=1)
    ap.add_argument('--tooth', type=int, default=8)
    ap.add_argument('--base', type=float, default=0.62)
    ap.add_argument('--short', type=float, default=0.17)
    ap.add_argument('--long', type=float, default=0.3)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    out = a.out or f'textures/toon/pillar_{a.mode}.png'
    if a.mode == 'crown':
        write_png(out, *crown(a))
    else:
        write_png(out, 8, 8, bytes([255, 255, 255, 255]) * 64)


if __name__ == '__main__':
    main()
