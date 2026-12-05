"""Writes textures/toon/spike_band.png: a two-band value strip for toon spike meshes (cone uv: v up).

Top rows (the tip, v = 1) are white; the bottom `--base` fraction is a grey of linear luma `--luma`. With the `spike`
material (ramp on luma, element gradient) the base band lands about two ramp stops below the tip: a hard 2-band spike.
`--edges N --edge-width W` also inks the N ridges of an N-sided cone (u = k/N) black, W of the u range per side: with the
`spike` material black lands on ramp stop 0, so every ridge, the silhouette included, gets a dark toon outline.
Pure Python (zlib + struct), no AI model.  python tools/textures/spike_band.py --base 0.42 --luma 0.5
"""
import argparse
import struct
import zlib


def srgb(linear: float) -> int:
    c = linear * 12.92 if linear <= 0.0031308 else 1.055 * linear ** (1 / 2.4) - 0.055
    return round(max(0.0, min(1.0, c)) * 255)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', type=float, default=0.42)
    ap.add_argument('--luma', type=float, default=0.5)
    ap.add_argument('--edges', type=int, default=0)
    ap.add_argument('--edge-width', type=float, default=0.0)
    ap.add_argument('--out', default='textures/toon/spike_band.png')
    a = ap.parse_args()
    w, h = (8, 64) if a.edges == 0 else (8 * a.edges, 64)  # 8 texels a face: magnified, so the ink stays a crisp line
    grey = srgb(a.luma)

    def inked(x: int) -> bool:
        if a.edges == 0:
            return False
        f = ((x + 0.5) / w * a.edges) % 1  # position across one face, 0..1
        return min(f, 1 - f) / a.edges < a.edge_width

    rows = b''
    for y in range(h):
        v = 1 - (y + 0.5) / h  # row 0 is the top (v = 1)
        g = 255 if v >= a.base else grey
        rows += b'\x00' + b''.join(bytes([0, 0, 0]) if inked(x) else bytes([g, g, g]) for x in range(w))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b'')
    with open(a.out, 'wb') as f:
        f.write(png)


if __name__ == '__main__':
    main()
