"""Procedural torn-leaf sprite (no AI, deterministic).

One 64 x 64 sprite: an irregular leaf with a pointed tip, a ragged noisy edge and a bite torn out of one side. Value
only (greyscale RGB, straight alpha): a lighter midrib, darker veins and a slightly darker shaded half, so the
particle colour gives the hue and the sprite gives the light.

  python tools/textures/procedural/leaf_torn.py   # writes textures/procedural/leaf_torn.png
"""
import math
import random
from pathlib import Path

from PIL import Image

SIZE = 64
SS = 4  # supersamples per axis for the alpha edge
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    rng = random.Random(11)
    ragged = [rng.uniform(-1, 1) for _ in range(24)]  # edge wobble around the outline

    def wobble(t: float) -> float:
        k = t * len(ragged)
        i = int(k) % len(ragged)
        f = k - int(k)
        return ragged[i] + (ragged[(i + 1) % len(ragged)] - ragged[i]) * f

    def inside(x: float, y: float) -> bool:
        # leaf axis along y (tip at the top), slightly curved; half-width a pointed sine profile
        t = 1 - y  # 0 at the stem end, 1 at the tip
        if t < 0.06 or t > 0.97:
            return False
        bend = 0.06 * math.sin(t * math.pi)
        w = 0.27 * math.sin(math.pi * ((t - 0.06) / 0.91) ** 0.8) ** 0.9
        side = 1 if x - 0.5 - bend > 0 else -1
        w *= 1 + 0.12 * wobble(t * 0.5 + (0.5 if side > 0 else 0))
        if abs(x - 0.5 - bend) > w:
            return False
        # a bite torn out of the right side
        return math.hypot(x - 0.78, y - 0.42) > 0.13

    img = Image.new("RGBA", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        for x in range(SIZE):
            hits = sum(
                inside((x + (sx + 0.5) / SS) / SIZE, (y + (sy + 0.5) / SS) / SIZE)
                for sy in range(SS)
                for sx in range(SS)
            )
            a = hits / (SS * SS)
            u, v = (x + 0.5) / SIZE, (y + 0.5) / SIZE
            t = 1 - v
            bend = 0.06 * math.sin(t * math.pi)
            d = u - 0.5 - bend
            rib = max(0.0, 1 - abs(d) / 0.025)
            vein = max(0.0, 1 - abs(((abs(d) * 4 + t * 2.2) % 0.5) - 0.25) / 0.05) * 0.5
            shade = 0.86 if d > 0 else 1.0
            val = (0.78 + 0.2 * rib - 0.12 * vein) * shade
            g = max(0, min(255, round(255 * val)))
            px[x, y] = (g, g, g, round(255 * a))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "leaf_torn.png"
    img.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
