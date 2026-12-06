"""Writes the toon light-column strips for cone meshes (cone uv: u around, v up).

`--mode solid` (textures/toon/pillar_solid.png): opaque white; a cone drawn with it is one flat band.
`--mode top` (textures/toon/pillar_top.png): opaque white with a ragged top: every `--tooth` texels of u the column
stops at its own height between `--low` and `--high` (v), with two lower-alpha steps of `--step` above it, so the
top of the column breaks into hard-edged rays that fade into the sky in steps instead of a flat cut. Pure Python (zlib + struct), no AI model.
  python tools/textures/pillar_band.py --mode solid
  python tools/textures/pillar_band.py --mode top --seed 3
"""
import argparse
import struct
import zlib


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--mode', choices=['solid', 'top'], default='solid')
    ap.add_argument('--seed', type=int, default=3)
    ap.add_argument('--tooth', type=int, default=4)
    ap.add_argument('--low', type=float, default=0.55)
    ap.add_argument('--high', type=float, default=0.86)
    ap.add_argument('--step', type=float, default=0.06)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    out = a.out or f'textures/toon/pillar_{a.mode}.png'
    w, h = (64, 128) if a.mode == 'top' else (8, 8)

    def cut(x: int) -> float:
        k = (x // a.tooth) * 0x9E3779B1 + a.seed * 0x85EBCA77
        k = ((k ^ (k >> 15)) * 0x2C1B3C6D) & 0xFFFFFFFF
        k ^= k >> 12
        return a.low + (a.high - a.low) * ((k & 0xFFFF) / 0xFFFF)

    def alpha(x: int, v: float) -> int:
        if a.mode == 'solid':
            return 255
        c = cut(x)
        return 255 if v < c else 120 if v < c + a.step else 50 if v < c + 2 * a.step else 0

    rows = b''
    for y in range(h):
        v = 1 - (y + 0.5) / h  # row 0 is the top (v = 1)
        rows += b'\x00' + b''.join(bytes([255, 255, 255, alpha(x, v)]) for x in range(w))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
