"""Procedural slash smear textures for crescent meshes (no AI, deterministic).

Both are 256 x 64, white RGB, straight alpha; u (x) runs along the arc, v (y) across it, v = 1 at the crescent's outer
edge (the top row, as textures load with flipY). Hue and value come from the effect (a ramp on alpha, or the tint).

slash_smear.png: a blade's motion blur. A thin, near-opaque hot line along the outer edge (the blade edge) over a body
  that fades toward the inner edge, broken into streaks along u (per-row 1-D noise: the blur of a moving edge). Along u
  it is brighter toward the head (u = 1) and fades out toward the tail (u = 0), so a sweep reads as travelling. Alpha
  encodes value: a ramp on alpha gives a white-hot edge, a mid body and a dark tail.
slash_band.png: a soft, wide band (most of the width, soft both edges), sin along u, with faint streaks. For the dark
  body under a smear, the air-distortion wake and dust sheets.

  python tools/textures/procedural/slash_smear.py   # writes textures/procedural/slash_{smear,band}.png
"""
import math
import random
from pathlib import Path

from PIL import Image

W, H = 256, 64
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def row_noise(seed: int, n: int) -> list[float]:
    """Smooth 1-D noise per row in 0..1 (two octaves of interpolated random values)."""
    rnd = random.Random(seed)
    def octave(cells: int) -> list[float]:
        pts = [rnd.random() for _ in range(cells + 2)]
        out = []
        for i in range(n):
            x = i / n * cells
            k = int(x)
            f = x - k
            f = f * f * (3 - 2 * f)
            out.append(pts[k] * (1 - f) + pts[k + 1] * f)
        return out
    a, b = octave(10), octave(26)
    return [0.6 * p + 0.4 * q for p, q in zip(a, b)]


def smoothstep(a: float, b: float, x: float) -> float:
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def smear() -> Image.Image:
    img = Image.new("RGBA", (W, H))
    px = img.load()
    streak = row_noise(7, H)
    # a slow along-u wobble of the streaks so they are not ruler-straight
    wob = row_noise(19, W)
    for row in range(H):
        v = 1 - (row + 0.5) / H
        edge = math.exp(-(((1 - v) / 0.07) ** 2))  # the hot blade edge
        body = (v ** 1.6) * (0.35 + 0.65 * streak[row])  # streaky blur fading to the inner edge
        for col in range(W):
            u = (col + 0.5) / W
            head = smoothstep(0.0, 0.75, u) * (1 - smoothstep(0.93, 1.0, u))
            w = 0.8 + 0.2 * wob[col]
            a = max(edge * (0.55 + 0.45 * head), 0.62 * body * w) * (0.25 + 0.75 * head)
            px[col, row] = (255, 255, 255, round(255 * min(1.0, a)))
    return img


def band() -> Image.Image:
    img = Image.new("RGBA", (W, H))
    px = img.load()
    streak = row_noise(31, H)
    for row in range(H):
        v = 1 - (row + 0.5) / H
        across = smoothstep(0.0, 0.35, v) * (1 - smoothstep(0.9, 1.0, v)) * (0.75 + 0.25 * streak[row])
        for col in range(W):
            u = (col + 0.5) / W
            along = math.sin(math.pi * u) ** 0.8
            px[col, row] = (255, 255, 255, round(255 * along * across))
    return img


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    smear().save(OUT / "slash_smear.png")
    band().save(OUT / "slash_band.png")


if __name__ == "__main__":
    main()
