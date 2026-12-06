"""Procedural bubble sprite for status/poison realistic (no AI, deterministic).

One 64 x 64 sprite: a gas bubble seen as a thin film. Value + alpha: a faint light film inside, denser and darker toward
the rim (the film seen edge-on, so the bubble keeps a dark outline on a light ground), a bright crescent highlight at the top left and a small
reflection at the bottom right. Greyscale, so the particle colour gives the hue.

  python tools/textures/procedural/poison_bubble.py   # writes textures/procedural/poison_bubble.png
"""
import math
from pathlib import Path

from PIL import Image

SIZE = 64
SS = 4
R = 0.46
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    img = Image.new("RGBA", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        for x in range(SIZE):
            acc_a, acc_v = 0.0, 0.0
            for sy in range(SS):
                for sx in range(SS):
                    u = (x + (sx + 0.5) / SS) / SIZE - 0.5
                    v = (y + (sy + 0.5) / SS) / SIZE - 0.5
                    d = math.hypot(u, v) / R
                    if d > 1:
                        continue
                    edge = d ** 6  # film seen edge-on
                    a = 0.15 + 0.8 * edge
                    val = 0.85 - 0.6 * edge  # the edge-on film is dark: a dark rim that reads on light ground
                    # highlight: a crescent at the top left
                    hl = math.hypot(u + 0.17, v + 0.17)
                    h = max(0.0, 1 - abs(hl - 0.12) / 0.03) * min(1.0, max(0.0, -(u + v + 0.34)) / 0.1)
                    # small reflection at the bottom right
                    r2 = max(0.0, 1 - math.hypot(u - 0.2, v - 0.22) / 0.05)
                    h = min(1.0, h + r2 * 0.8)
                    a = min(1.0, a + h)
                    val = min(1.0, val + 0.3 * h)
                    acc_a += a
                    acc_v += val * a
            n = SS * SS
            a = acc_a / n
            val = acc_v / acc_a if acc_a else 1.0
            g = round(255 * val)
            px[x, y] = (g, g, g, round(255 * a))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "poison_bubble.png"
    img.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
