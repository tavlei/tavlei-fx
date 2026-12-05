"""Procedural swirl-stripe flipbooks for vortex/whirlwind (no AI, deterministic).

Each sheet is 8 x 8 cells of 256 px. A cell maps onto a whole cone mesh (u around, v up), so a stripe whose phase is
K*u + M*v is a helix around the funnel; frame f shifts the phase by f/64, so the sheet played at 64 frames per loop
turns the helix once per loop with no seam. `down` sheets are for the cone flipped by rotation3d [180, 0, 0]: phase
-K*u - M*v*(lower height / upper height), so the helix runs on across the joint.

  python tools/textures/procedural/whirl_stripes.py   # writes textures/procedural/whirl_*.png
"""
from pathlib import Path

from PIL import Image

COLS = ROWS = 8
CELL = 256
K = 2  # stripe starts around the funnel (a whole number, so u wraps)
M = 3.5  # stripe periods over the upper cone's height: low, wide-wrapping bands, not a candy twist
LOWER = 1.05 / 1.35  # lower cone height / upper cone height (effects/vortex/whirlwind/toon.fx.ts)
SHEETS = {"wide": (0.0, 0.46), "thin": (0.6, 0.1)}  # name: (phase offset, duty)
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def sheet(offset: float, duty: float, down: bool) -> Image.Image:
    # Edge coverage: phase distance to the stripe edge in pixels (one phase unit spans CELL / K px around), clamped.
    px = CELL / max(K, M)
    img = Image.new("RGBA", (COLS * CELL, ROWS * CELL), (255, 255, 255, 0))
    alpha = bytearray(COLS * CELL * ROWS * CELL)
    w = COLS * CELL
    for f in range(COLS * ROWS):
        r, c = divmod(f, COLS)
        for y in range(CELL):
            v = 1 - (y + 0.5) / CELL  # image rows run top-down; v runs up
            row = (r * CELL + y) * w + c * CELL
            for x in range(CELL):
                u = (x + 0.5) / CELL
                base = -K * u - M * LOWER * v if down else K * u + M * v
                ph = (base - f / (COLS * ROWS) - offset) % 1.0
                d = min(ph, duty - ph) if ph < duty else -min(ph - duty, 1 - ph)
                alpha[row + x] = round(255 * min(1.0, max(0.0, d * px + 0.5)))
    img.putalpha(Image.frombytes("L", img.size, bytes(alpha)))
    return img


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (offset, duty) in SHEETS.items():
        for down in (False, True):
            path = OUT / f"whirl_{name}_{'down' if down else 'up'}.png"
            sheet(offset, duty, down).save(path, optimize=True)
            print(path)


if __name__ == "__main__":
    main()
