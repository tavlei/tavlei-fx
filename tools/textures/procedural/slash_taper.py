"""Procedural tapered slash textures for crescent meshes, and a ragged contact burst (no AI, deterministic).

Crescent uv (spec/src/semantics/meshes.ts): u runs along the arc, v across it, v = 1 at the outer edge (the top row, as
textures load with flipY); the mesh's own width is width * sin(pi u), a filled lens. These textures draw only a band
along the outer edge whose fraction of the mesh width shrinks toward both tips, so the drawn stroke is a thin tapered
arc, not a filled lens. All are white RGB with straight alpha; hue and value come from the effect (a ramp on alpha, or
the tint).

slash_taper.png (256 x 64): a blade's motion blur. A hot near-opaque line on the outer edge over a streaky body that
  fades inward (streaks follow the band, the blur of a moving edge) and is eroded by noise at its inner side. Along u it
  fades out toward both tips, brighter toward the head (u = 1).
slash_taper_body.png (256 x 64): a soft band a little wider than slash_taper's, same taper, for the darker body laid
  under the smear (a dark rim on light backgrounds).
whip_handle.png, whip_tip.png, whip_both.png (256 x 256): one piece of a thin lash, drawn only over u in [0.12, 0.88],
  so one piece covers a whole stretch of the lash in one mesh (no segments, no beads or alpha lumps). The band's
  absolute thickness is constant (its fraction of the mesh width is divided by sin(pi u)) with a slight taper; the
  handle variant starts soft and ends hard (to meet the next piece), the tip variant starts hard and tapers to a point,
  'both' starts soft and tapers. Across the band a hot centre and a lower-alpha edge.
contact_burst.png (128 x 128): a hot core inside an irregular burst of ragged tongues of different lengths, longer
  along x; noise breaks the tongues' edges. Nothing reaches the image border.

  python tools/textures/procedural/slash_taper.py   # writes textures/procedural/{slash_taper,slash_taper_body,whip_handle,whip_tip,whip_both,contact_burst}.png
"""
import math
import random
from pathlib import Path

from PIL import Image

W, H = 256, 64
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def noise1(seed: int, n: int, cells: tuple[int, ...] = (10, 26)) -> list[float]:
    """Smooth 1-D value noise in 0..1 sampled at n points (octaves of interpolated random values)."""
    rnd = random.Random(seed)
    octs = []
    for c in cells:
        pts = [rnd.random() for _ in range(c + 2)]
        o = []
        for i in range(n):
            x = i / n * c
            k = int(x)
            f = x - k
            f = f * f * (3 - 2 * f)
            o.append(pts[k] * (1 - f) + pts[k + 1] * f)
        octs.append(o)
    wts = [0.6, 0.4, 0.25][: len(octs)]
    tot = sum(wts)
    return [sum(w * o[i] for w, o in zip(wts, octs)) / tot for i in range(n)]


def noise2(seed: int, w: int, h: int, cx: int, cy: int) -> list[list[float]]:
    """Smooth 2-D value noise in 0..1 on a cx x cy lattice."""
    rnd = random.Random(seed)
    g = [[rnd.random() for _ in range(cx + 2)] for _ in range(cy + 2)]
    out = []
    for y in range(h):
        fy = y / h * cy
        j = int(fy)
        ty = fy - j
        ty = ty * ty * (3 - 2 * ty)
        row = []
        for x in range(w):
            fx = x / w * cx
            i = int(fx)
            tx = fx - i
            tx = tx * tx * (3 - 2 * tx)
            a = g[j][i] * (1 - tx) + g[j][i + 1] * tx
            b = g[j + 1][i] * (1 - tx) + g[j + 1][i + 1] * tx
            row.append(a * (1 - ty) + b * ty)
        out.append(row)
    return out


def smoothstep(a: float, b: float, x: float) -> float:
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def taper_frac(u: float, scale: float) -> float:
    """Fraction of the mesh width the band covers at u: shrinks toward both tips (absolute width ~ sin^1.7)."""
    return scale * math.sin(math.pi * u) ** 0.7


def along(u: float) -> float:
    """Alpha along the arc: fades out toward both tips, brighter toward the head (u = 1)."""
    s = math.sin(math.pi * u)
    return (s ** 1.4) * (0.45 + 0.55 * smoothstep(0.0, 0.8, u))


def smear() -> Image.Image:
    img = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    px = img.load()
    streak = noise1(7, 200, (14, 37))  # indexed by depth into the band
    wob = noise1(19, W, (6, 17))
    ero = noise2(23, W, H, 24, 6)
    for col in range(W):
        u = (col + 0.5) / W
        f = max(1e-4, taper_frac(u, 0.38))
        au = along(u)
        for row in range(H):
            v = 1 - (row + 0.5) / H
            d = (1 - v) / f  # 0 at the outer edge, 1 at the band's inner side
            if d >= 1.2:
                px[col, row] = (255, 255, 255, 0)
                continue
            edge = math.exp(-((d / 0.13) ** 2))
            k = min(199, max(0, int(min(1.0, d) * 190 + 8 * wob[col])))
            body = (max(0.0, 1 - d) ** 0.9) * (0.35 + 0.65 * streak[k])
            # noise erosion eats the inner side of the body first
            body *= smoothstep(0.25, 0.6, ero[row][col] + 0.55 * (1 - d))
            a = max(0.95 * edge, 0.85 * body) * au
            px[col, row] = (255, 255, 255, round(255 * min(1.0, a)))
    return img


def body() -> Image.Image:
    img = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    px = img.load()
    for col in range(W):
        u = (col + 0.5) / W
        f = max(1e-4, taper_frac(u, 0.5))
        au = math.sin(math.pi * u) ** 1.4
        for row in range(H):
            v = 1 - (row + 0.5) / H
            d = (1 - v) / f
            across = smoothstep(1.0, 0.45, d) * smoothstep(0.0, 0.06, v - 0.0) * (1 - smoothstep(0.985, 1.0, v) * 0.5)
            px[col, row] = (255, 255, 255, round(255 * min(1.0, across * au)))
    return img


#: whip pieces draw only u in [U0, U1] (the mesh is thick enough there); the rest of the crescent stays empty.
U0, U1 = 0.12, 0.88


def whip(kind: str) -> Image.Image:
    """One lash piece. The band's absolute half-thickness (in units of the mesh width) is constant except a slight
    linear taper over [U0, U1] (1 -> 0.92, so a next piece 0.92 as wide continues it); its fraction of the local mesh
    width is divided by sin(pi u). kind: 'handle' (soft start at U0, hard end at U1), 'tip' (hard start, tapers to a
    point at U1 and fades), 'both' (soft start and tapered tip)."""
    hh = 256  # tall: the band is only a few % of the height near the tip, so 64 rows alias into dots
    img = Image.new("RGBA", (W, hh), (255, 255, 255, 0))
    px = img.load()
    half = 0.16  # a wide fraction, so the mesh stays narrow (a wide crescent on a small circle folds over its centre)
    for col in range(W):
        u = (col + 0.5) / W
        if u < U0 - 0.002 or u > U1 + 0.002:
            continue
        x = min(1.0, max(0.0, (u - U0) / (U1 - U0)))  # 0..1 along the drawn part
        s = math.sin(math.pi * u)
        thick = half * (1 - 0.08 * x)
        au = smoothstep(U0 - 0.002, U0, u) * (1 - smoothstep(U1, U1 + 0.002, u))
        if kind in ("tip", "both"):
            thick *= max(0.0, 1 - x) ** 0.6
            au = smoothstep(U0 - 0.002, U0, u) * (1 - smoothstep(0.55, 1.0, x))
        if kind in ("handle", "both"):
            thick *= 0.6 + 0.4 * smoothstep(0.0, 0.5, x)
            au = smoothstep(0.0, 0.45, x) * (au if kind == "both" else 1 - smoothstep(U1, U1 + 0.002, u))
        hf = max(1e-4, thick / s)
        centre = 1 - half / s - 0.01  # the same centre line for every kind: a true circle at constant depth
        for row in range(hh):
            v = 1 - (row + 0.5) / hh
            d = abs(v - centre) / hf
            if d >= 1:
                continue
            across = (1 - d * d) ** 0.6
            a = au * (0.55 + 0.45 * smoothstep(0.75, 0.2, d)) * smoothstep(1.0, 0.7, d) * (0.6 + 0.4 * across)
            px[col, row] = (255, 255, 255, round(255 * min(1.0, a)))
    return img


def burst() -> Image.Image:
    n = 128
    img = Image.new("RGBA", (n, n), (255, 255, 255, 0))
    px = img.load()
    rnd = random.Random(41)
    tongues = []
    for i in range(7):
        ang = (i + rnd.uniform(-0.4, 0.4)) / 7 * 2 * math.pi
        length = rnd.uniform(0.2, 0.46)
        length *= 0.6 + 0.4 * abs(math.cos(ang))  # longer along x
        width = rnd.uniform(0.28, 0.5)
        tongues.append((ang, min(0.46, length), width))
    ero = noise2(43, n, n, 9, 9)
    for y in range(n):
        for x in range(n):
            dx = (x + 0.5) / n - 0.5
            dy = (y + 0.5) / n - 0.5
            r = math.hypot(dx, dy)
            th = math.atan2(dy, dx)
            reach = 0.16
            for ang, length, width in tongues:
                dth = math.atan2(math.sin(th - ang), math.cos(th - ang))
                reach = max(reach, 0.16 + (length - 0.16) * math.exp(-((dth / width) ** 2)))
            reach *= 0.65 + 0.6 * ero[y][x]
            q = r / reach
            if q >= 1 or r > 0.48:
                continue
            tongue = (1 - q) ** 1.2
            core = math.exp(-((r / 0.08) ** 2))
            a = max(core, 0.7 * tongue)
            px[x, y] = (255, 255, 255, round(255 * min(1.0, a)))
    return img


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    smear().save(OUT / "slash_taper.png")
    body().save(OUT / "slash_taper_body.png")
    whip("both").save(OUT / "whip_both.png")
    whip("tip").save(OUT / "whip_tip.png")
    whip("handle").save(OUT / "whip_handle.png")
    burst().save(OUT / "contact_burst.png")


if __name__ == "__main__":
    main()
