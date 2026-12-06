"""Procedural looping far-leaf sheet for weather/leaves realistic (no AI, deterministic, Pillow only).

One 8 x 8 flipbook (cells of 256 px) of many small, slightly blurred distant leaves drifting right and down over a
square billboard. Time is periodic: each leaf lives half a loop at a fixed phase, turns into view, drifts with a sway
while it tumbles (in-plane turn + edge-on squash) and turns away again, so frame 63 runs on into frame 0 with no seam.
Leaves only fill the part of the square the default rig camera sees (the upper 70 % plus a margin, the billboard is centred on
the effect's anchor below the view centre). Grey values only: the hue comes from the emitter.

  python tools/textures/procedural/far_leaves.py   # writes textures/procedural/far_leaves.png
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from leaf_tumble import leaf  # noqa: E402

COLS = ROWS = 8
CELL = 256
N = COLS * ROWS
LEAVES = 230
LIFE = 0.5  # share of the loop each leaf is in view
TOP, BOTTOM = 0.0, 0.85  # rows the camera sees (share of the cell height), with a margin below
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    rnd = random.Random(7)
    sprites = []
    for kind in ("a", "b"):
        big = leaf(kind, False)
        sprites.append(big.resize((48, 48), Image.Resampling.LANCZOS))
    leaves = []
    for _ in range(LEAVES):
        leaves.append({
            "phase": rnd.random(),
            "x": rnd.uniform(-0.15, 1.0),
            "y": rnd.uniform(TOP - 0.05, BOTTOM - 0.05),
            "dx": rnd.uniform(0.1, 0.16),
            "dy": rnd.uniform(0.04, 0.09),
            "sway": rnd.uniform(0.008, 0.02),
            "len": rnd.uniform(14, 18),
            "spin": rnd.choice((-1, 1)) * rnd.uniform(0.6, 1.4),
            "flips": rnd.choice((1, 2)),
            "rot0": rnd.uniform(0, 360),
            "shade": rnd.uniform(0.9, 1.0),
            "kind": rnd.randrange(2),
        })
    img = Image.new("RGBA", (COLS * CELL, ROWS * CELL), (255, 255, 255, 0))
    for f in range(N):
        t = f / N
        cell = Image.new("LA", (CELL, CELL), (0, 0))
        for lf in leaves:
            age = (t - lf["phase"]) % 1.0
            if age >= LIFE:
                continue
            u = age / LIFE  # 0..1 over the leaf's life
            turn = math.sin(math.pi * min(1.0, u / 0.12, (1 - u) / 0.12) / 2) if (u < 0.12 or u > 0.88) else 1.0
            x = (lf["x"] + lf["dx"] * u) * CELL
            y = (lf["y"] + lf["dy"] * u + lf["sway"] * math.sin(2 * math.pi * 2 * u)) * CELL
            flip = abs(math.cos(math.pi * lf["flips"] * u + lf["rot0"]))
            w = max(1, round(lf["len"] * 0.55 * max(0.15, flip) * turn))
            h = max(1, round(lf["len"] * turn))
            s = sprites[lf["kind"]].resize((w * 3, h * 3), Image.Resampling.LANCZOS)
            s = s.rotate(lf["rot0"] + lf["spin"] * 180 * u, resample=Image.Resampling.BICUBIC, expand=True)
            s = s.resize((max(1, s.width // 3), max(1, s.height // 3)), Image.Resampling.LANCZOS)
            l, a = s.split()
            l = l.point(lambda p, k=lf["shade"] * (0.85 + 0.15 * flip) * 1.15: min(255, round(p * k)))
            s = Image.merge("LA", (l, a)).filter(ImageFilter.GaussianBlur(0.5))
            cell.paste(s, (round(x - s.width / 2), round(y - s.height / 2)), s.getchannel("A"))
        r, c = divmod(f, COLS)
        img.paste(cell.convert("RGBA"), (c * CELL, r * CELL))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "far_leaves.png"
    img.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
