"""Writes textures/toon/rune_orbit_{out,body,core}.png: a 4 x 4 flipbook (16 frames) of three rune glyphs circling an
orbit ring, with a dashed inner ring turning the other way, for one flat quad per band (outline, body, core).

Frame f turns the runes by f * 120 / 16 degrees and the six inner dashes back by f * 60 / 16 degrees, so frame 16 equals
frame 0 (three runes 120 degrees apart, six dashes 60 degrees apart): played once per loop period the orbit is seamless.
The runes stay upright in the texture (they circle without spinning). The glyph strokes are those of rune_glyphs.py
(dagaz, othala, thurs). Three masks from one drawing (wide dark outline, body, thin core) line up on three same-size
particles. White rgb, alpha mask, hard edges (4x supersampled with Pillow). Pure code, no inputs, no AI model.
python tools/textures/rune_orbit.py --out textures/toon
"""
import argparse
import math
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rune_glyphs import GLYPHS  # noqa: E402

RUNES = ['dagaz', 'othala', 'thurs']
FRAMES, COLS = 16, 4
# In units of the cell half-size: orbit radius, rune half-size, inner ring radius.
ORBIT, RUNE, INNER = 0.6, 0.23, 0.36
# Stroke radii per band (cell half-size units) for: runes (in glyph box units, scaled by RUNE), orbit ring, inner dashes.
BANDS = {
    'out': {'rune': 0.25, 'orbit': 0.045, 'dash': 0.04},
    'body': {'rune': 0.15, 'orbit': 0.025, 'dash': 0.022},
    'core': {'rune': 0.06, 'orbit': 0.0, 'dash': 0.0},
}
SS = 4


def stroke(d: ImageDraw.ImageDraw, pts, r: float) -> None:
    """A polyline of radius r (px) with round joints and ends."""
    w = max(1, round(2 * r))
    d.line(pts, fill=255, width=w, joint='curve')
    for x, y in pts:
        d.ellipse((x - r, y - r, x + r, y + r), fill=255)


def arc(d: ImageDraw.ImageDraw, cx: float, cy: float, rad: float, a0: float, a1: float, r: float, n: int = 48) -> None:
    pts = [(cx + rad * math.cos(a0 + (a1 - a0) * k / n), cy - rad * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]
    stroke(d, pts, r)


def cell(band: str, f: int, size: int) -> Image.Image:
    s = size * SS
    h = s / 2
    im = Image.new('L', (s, s), 0)
    d = ImageDraw.Draw(im)
    b = BANDS[band]
    if b['orbit']:
        arc(d, h, h, ORBIT * h, 0, 2 * math.pi, b['orbit'] * h, 160)
    if b['dash']:
        turn = -math.radians(f * 60 / FRAMES)
        for k in range(6):
            a = turn + k * math.pi / 3
            arc(d, h, h, INNER * h, a, a + math.radians(26), b['dash'] * h, 12)
    for i, name in enumerate(RUNES):
        a = math.radians(90 + i * 120 + f * 120 / FRAMES)
        cx, cy = h + ORBIT * h * math.cos(a), h - ORBIT * h * math.sin(a)
        for line in GLYPHS[name]:
            stroke(d, [(cx + x * RUNE * h, cy - y * RUNE * h) for x, y in line], b['rune'] * RUNE * h)
    return im.resize((size, size), Image.LANCZOS).point(lambda v: 255 if v >= 128 else (0 if v < 40 else v))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='textures/toon')
    ap.add_argument('--cell', type=int, default=256)
    a = ap.parse_args()
    rows = FRAMES // COLS
    for band in BANDS:
        alpha = Image.new('L', (a.cell * COLS, a.cell * rows), 0)
        for f in range(FRAMES):
            alpha.paste(cell(band, f, a.cell), ((f % COLS) * a.cell, (f // COLS) * a.cell))
        img = Image.new('RGBA', alpha.size, (255, 255, 255, 0))
        img.putalpha(alpha)
        img.save(f'{a.out}/rune_orbit_{band}.png')


if __name__ == '__main__':
    main()
