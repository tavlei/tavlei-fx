"""Procedural lash band (no AI, deterministic): one soft segment of a thin curved stroke, for crescent meshes.

128 x 64, white RGB, straight alpha. Along x (the crescent's u, around the arc) the alpha is sin^2, so segments laid
at half overlap sum to an even line (no beads). Across y (the crescent's v) the alpha is a narrow soft band near one
edge: v = 1 is the crescent's outer edge, whose radius is constant, so the stroke follows a true circle instead of the
mesh's lens-shaped centre line (the inner edge moves in toward the tips). Hue comes from the effect (ramp or tint).

  python tools/textures/procedural/lash_band.py   # writes textures/procedural/lash_band.png
"""
import math
from pathlib import Path

from PIL import Image

W, H = 128, 64
#: band centre and half-width across v (v = 1 at the top row of the image, as textures load with flipY).
CENTRE = 0.86
HALF = 0.1
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    img = Image.new("RGBA", (W, H))
    px = img.load()
    for row in range(H):
        v = 1 - (row + 0.5) / H
        d = abs(v - CENTRE) / HALF
        across = max(0.0, 1 - d * d) ** 1.5
        for col in range(W):
            u = (col + 0.5) / W
            along = math.sin(math.pi * u) ** 2
            px[col, row] = (255, 255, 255, round(255 * along * across))
    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / "lash_band.png")


if __name__ == "__main__":
    main()
