"""Procedural soft swirl flipbooks for vortex/whirlpool realistic (no AI, deterministic, Pillow only).

A cell wraps a whole mesh (u around, v up a cone or across a ring). The pattern is a sum of waves whose u frequency is
a whole number (so u wraps) and whose crests run along a spiral, softly thresholded into broken streaks. Frame f
shifts every row along u: inner rows by more whole turns per loop than outer ones, so the water turns faster near the
centre, and after 64 frames every row is back where it started (a seamless loop).

  funnel_water: grey-to-white water body with darker streaks, darkening into the throat, alpha mostly solid.
  funnel_foam:  white broken foam streaks (alpha), denser near the mouth.
  surface_water: the streaked water surface round the mouth, alpha thinning out to 0 at the outer edge.
  surface_foam: white foam streaks spiralling in across a flat ring, alpha fading to 0 at both edges (no hard ring).

  python tools/textures/procedural/swirl_water.py   # writes textures/procedural/swirl_*.png
"""
import math
import random
from pathlib import Path

from PIL import Image

COLS = ROWS = 8
CELL = 256
N = COLS * ROWS
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def waves(seed: int, k: int, m: float, n: int, spread: float) -> list[tuple[int, float, float, float]]:
    """Waves (u freq, v freq, phase, amplitude) whose crests lie near the spiral direction (k turns, m across)."""
    rnd = random.Random(seed)
    out = []
    for i in range(n):
        scale = 1 + i * 0.55
        ku = max(1, round(k * scale + rnd.uniform(-spread, spread) * scale))
        mv = m * scale * rnd.uniform(0.75, 1.3)
        out.append((ku, mv, rnd.uniform(0, 2 * math.pi), 1 / scale ** 0.8))
    return out


def field(ws, u: float, v: float) -> float:
    s = sum(a * math.sin(2 * math.pi * (ku * u + mv * v) + ph) for ku, mv, ph, a in ws)
    return s / sum(a for *_, a in ws)


def smooth(e0: float, e1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def seed_of(kind: str) -> int:
    return {"funnel_water": 10, "funnel_foam": 20, "surface_water": 40, "surface_foam": 30}[kind]


def base(kind: str) -> Image.Image:
    """The cell at frame 0, grey value + alpha."""
    img = Image.new("LA", (CELL, CELL))
    px = img.load()
    if kind == "funnel_water":
        ws = waves(11, 8, 4.0, 7, 2)
        ws2 = waves(12, 14, 9.0, 5, 3)
    elif kind == "funnel_foam":
        ws = waves(21, 10, 4.0, 9, 5)  # wide spread: arms of uneven spacing and width
        ws2 = waves(22, 5, 9.0, 5, 3)  # breaks the streaks along their length
    elif kind == "surface_water":
        ws = waves(41, 12, 3.0, 7, 2.5)
        ws2 = waves(42, 20, 6.0, 5, 3)
    else:
        ws = waves(31, 9, 3.0, 9, 5)
        ws2 = waves(32, 6, 8.0, 5, 3)
    # Per-arm irregularity: a slow field round u (whole turns, so it wraps) that makes some arms strong and bright and
    # others faint and thin, and fine noise that frays the streak edges into foam.
    arm = waves(seed_of(kind) + 3, 2, 0.6, 4, 1.5)
    fray = waves(seed_of(kind) + 4, 37, 21.0, 5, 6)
    for y in range(CELL):
        v = 1 - (y + 0.5) / CELL  # v runs up the image
        for x in range(CELL):
            u = (x + 0.5) / CELL
            f, g = field(ws, u, v), field(ws2, u, v)
            e, h = 0.5 + 0.5 * field(arm, u, v), field(fray, u, v)
            if kind == "funnel_water":
                val = (0.72 + 0.22 * f + 0.08 * g) * (1 - 0.85 * v ** 1.1)  # lit water with darker troughs, near black deep down
                a = 0.92 + 0.08 * f  # solid down into the throat (a see-through throat shows a light ground as a hole)
                a *= 0.35 + 0.65 * smooth(0.0, 0.05 + 0.04 * (g + 1), v)  # a broken, see-through mouth edge
            elif kind == "funnel_foam":
                val = 0.7 + 0.3 * e  # brighter on the strong arms
                density = 0.25 + 0.75 * (1 - v)  # more foam near the mouth (v = 0)
                a = smooth(0.12 + 0.3 * (1 - e), 0.6, f + 0.35 * g + 0.22 * h - (1 - density) * 0.5) * smooth(0.95, 0.5, v) * (0.55 + 0.45 * smooth(0.0, 0.08, v))
                a *= 0.35 + 0.65 * e
            elif kind == "surface_water":
                val = 0.8 + 0.2 * f + 0.06 * g  # the water surface round the mouth, streaked
                a = (0.8 + 0.2 * f) * smooth(1.0, 0.15, v) ** 1.5  # solid at the mouth, thinning out to nothing
            else:
                val = 0.7 + 0.3 * e
                a = smooth(0.2 + 0.3 * (1 - e), 0.7, f + 0.45 * g + 0.25 * h - 0.25 * v) * smooth(0.0, 0.15, v) * smooth(1.0, 0.45, v) * 0.95  # densest near the mouth
                a *= 0.3 + 0.7 * e
            if kind.startswith("surface") and (y < 3 or y > CELL - 4):
                a = 0.0  # clear margin rows: filtering never picks up the neighbouring cell
            px[x, y] = (round(255 * max(0.0, min(1.0, val))), round(255 * max(0.0, min(1.0, a))))
    return img


def sheet(kind: str, inner_turns: int, outer_turns: int, inner_at_top: bool) -> Image.Image:
    cell = base(kind)
    img = Image.new("LA", (COLS * CELL, ROWS * CELL))
    for f in range(N):
        r, c = divmod(f, COLS)
        frame = Image.new("LA", (CELL, CELL))
        for y in range(CELL):
            v = 1 - (y + 0.5) / CELL
            w = v if inner_at_top else 1 - v  # 1 = innermost row
            turns = outer_turns + (inner_turns - outer_turns) * w
            # whole turns per loop at both ends; rows between interpolate (a smooth shear that loops)
            shift = round(turns * f / N * CELL) % CELL
            row = cell.crop((0, y, CELL, y + 1))
            frame.paste(row.crop((shift, 0, CELL, 1)), (0, y))
            if shift:
                frame.paste(row.crop((0, 0, shift, 1)), (CELL - shift, y))
        img.paste(frame, (c * CELL, r * CELL))
    return img.convert("RGBA")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    # Funnel: the cone's v runs from radiusBottom (the wide mouth, v 0) to radiusTop (the throat, v 1, turns fastest).
    # Ring: v runs across; the inner edge (v 0) turns fastest.
    for kind, inner_at_top in (("funnel_water", True), ("funnel_foam", True), ("surface_foam", False), ("surface_water", False)):
        path = OUT / f"swirl_{kind}.png"
        sheet(kind, 2, 1, inner_at_top).save(path, optimize=True)
        print(path)


if __name__ == "__main__":
    main()
