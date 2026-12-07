"""Procedural volumetric flipbooks for realistic explosions: fireball, smoke plume, debris/dust burst (no AI, no inputs).

Each atlas is 8 x 8 cells of 256 px (2048 px), one one-shot clip of 64 frames, played once per particle. Every frame is a
small volume (256 x 256 x 96 samples) built from tileable band-limited 3D noise and rendered with an
emission/absorption ray march along the view axis. Light comes from above (self-shadow from a running sum of density
from the top), so the masses read as rolling 3D forms rather than flat stickers.

The atlases are white/luma only: RGB is one grey value (the material's luma ramp gives the hue), alpha is straight.
Every cell keeps a clear border of at least 10 % (nothing reaches past 0.8 of the half-cell from its centre), so no
frame is ever cut by the cell edge. The first frame starts small and the last frame is empty (no pop on death).

  fireball_burst  a turbulent fireball: a white-hot core that rolls up and out through a dark smoke shell with sharp
                  ridged turbulence, cools to soot and dissolves by noise erosion.
  smoke_plume     a soft billowing plume: lobes that swell and climb, lit from above, thinning out smoothly.
  debris_burst    a sharp dust/debris burst: ridged radial dust jets thrown up and out that sag under gravity and
                  spread into a settling haze, plus angular chips that arc out with short motion streaks.

  uv run --no-project --with numpy --with pillow python tools/textures/procedural/burst_atlases.py [--only NAME]
      # writes textures/procedural/{fireball_burst,smoke_plume,debris_burst}.png + .provenance.json
"""

import argparse
import hashlib
import json
import math
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

COLS = ROWS = 8
FRAMES = COLS * ROWS
CELL = 256
DEPTH = 96
EXTENT = 0.8  # content stays inside |x|,|y| < EXTENT of the half-cell: a clear border of 10 % of the cell
ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "textures" / "procedural"
SCRIPT = "tools/textures/procedural/burst_atlases.py"
NAMES = ("fireball_burst", "smoke_plume", "debris_burst")
SEEDS = {"fireball_burst": 901, "smoke_plume": 902, "debris_burst": 903}

# --------------------------------------------------------------------------------------------- noise


def noise_volume(seed: int, size: int = 64, k0: float = 5.0, width: float = 2.2) -> np.ndarray:
    """Tileable band-limited noise (unit std): white noise filtered by a Gaussian ring around k0 cycles per period."""
    rng = np.random.default_rng(seed)
    white = rng.standard_normal((size, size, size)).astype(np.float32)
    k = np.fft.fftfreq(size) * size
    kk = np.sqrt(k[:, None, None] ** 2 + k[None, :, None] ** 2 + k[None, None, :] ** 2)
    filt = np.exp(-(((kk - k0) / width) ** 2))
    vol = np.real(np.fft.ifftn(np.fft.fftn(white) * filt)).astype(np.float32)
    return vol / vol.std()


class Noise:
    def __init__(self, seed: int):
        self.vol = noise_volume(seed)
        self.g = self.vol.shape[0]
        self.flat = self.vol.ravel()

    def sample(self, x, y, z):
        """Trilinear sample, coordinates in noise periods (1.0 = one tile)."""
        g = self.g
        x, y, z = x * g, y * g, z * g
        x0, y0, z0 = np.floor(x), np.floor(y), np.floor(z)
        fx, fy, fz = (x - x0).astype(np.float32), (y - y0).astype(np.float32), (z - z0).astype(np.float32)
        xi, yi, zi = x0.astype(np.int64) % g, y0.astype(np.int64) % g, z0.astype(np.int64) % g
        xj, yj, zj = (xi + 1) % g, (yi + 1) % g, (zi + 1) % g
        f = self.flat

        def at(a, b, c):
            return f[(a * g + b) * g + c]

        c00 = at(zi, yi, xi) * (1 - fx) + at(zi, yi, xj) * fx
        c01 = at(zi, yj, xi) * (1 - fx) + at(zi, yj, xj) * fx
        c10 = at(zj, yi, xi) * (1 - fx) + at(zj, yi, xj) * fx
        c11 = at(zj, yj, xi) * (1 - fx) + at(zj, yj, xj) * fx
        c0 = c00 * (1 - fy) + c01 * fy
        c1 = c10 * (1 - fy) + c11 * fy
        return c0 * (1 - fz) + c1 * fz

    def fbm(self, x, y, z, octaves=5, freq=0.5, gain=0.5, ridged=False):
        """Sum of octaves, roughly in [-1, 1]. ridged: sharp creases (1 - |n|), remapped to [-1, 1]."""
        total = np.zeros_like(x, dtype=np.float32)
        amp, norm, f = 1.0, 0.0, freq
        for o in range(octaves):
            # offset each octave so the lattices do not line up
            n = self.sample(x * f + 0.31 * o, y * f + 0.57 * o, z * f + 0.13 * o) * 0.55
            if ridged:
                n = (1.0 - np.abs(n)) ** 2 * 2.0 - 1.0
            total += amp * n
            norm += amp
            amp *= gain
            f *= 2.03
        return total / norm


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


# --------------------------------------------------------------------------------------------- grid and render


def grid():
    lin = (np.arange(CELL, dtype=np.float32) + 0.5) / CELL * 2 - 1
    zs = np.linspace(0.9, -0.9, DEPTH, dtype=np.float32)  # index 0 is nearest the camera (camera on +z)
    z, y, x = np.meshgrid(zs, -lin, lin, indexing="ij")  # (D, N, N); row 0 is the top of the image (+y)
    return x, y, z


DZ = 1.8 / (DEPTH - 1)
DY = 2.0 / CELL


def light_from_top(rho: np.ndarray, k: float) -> np.ndarray:
    """Transmittance of light falling from above (and a little from the front): exp(-k * density above)."""
    above = np.cumsum(rho, axis=1) * DY  # axis 1 is y, row 0 is the top
    front = np.cumsum(rho, axis=0) * DZ
    return np.exp(-k * (above + 0.35 * front))


def march(sigma: np.ndarray, luma: np.ndarray):
    """Front-to-back compositing along z. Returns straight luma and alpha (N x N)."""
    a = 1.0 - np.exp(-sigma * DZ)
    trans = np.cumprod(np.concatenate([np.ones_like(a[:1]), 1.0 - a[:-1]], axis=0), axis=0)
    w = trans * a
    alpha = w.sum(axis=0)
    c = (w * luma).sum(axis=0)
    straight = np.where(alpha > 1e-5, c / np.maximum(alpha, 1e-5), 0.0)
    return np.clip(straight, 0, 1), np.clip(alpha, 0, 1)


def border_mask():
    """1 inside the safe area, 0 at the cell edge: a soft fade from EXTENT to EXTENT + 0.06 (still inside 90 %)."""
    lin = (np.arange(CELL, dtype=np.float32) + 0.5) / CELL * 2 - 1
    yy, xx = np.meshgrid(-lin, lin, indexing="ij")
    m = np.maximum(np.abs(xx), np.abs(yy))
    return 1.0 - smoothstep(EXTENT - 0.04, EXTENT + 0.02, m)


# --------------------------------------------------------------------------------------------- fireball


def fireball_frame(i: int):
    tau = i / (FRAMES - 1)
    nz = Noise(SEEDS["fireball_burst"])
    nt = Noise(SEEDS["fireball_burst"] + 1)
    x, y, z = grid()
    # The ball blooms fast, then grows slowly while it climbs and spreads a little sideways (a squat cap on top).
    R = 0.08 + 0.345 * (1 - math.exp(-tau / 0.1)) + 0.045 * tau
    cy = -0.2 + 0.2 * tau**1.2
    qx, qy, qz = x, (y - cy) / (1.0 + 0.1 * tau), z
    r = np.sqrt(qx * qx + qy * qy + qz * qz) + 1e-6
    act = r < R * 1.5
    qx, qy, qz, r = qx[act], qy[act], qz[act], r[act]
    # Rolling: the noise turns about the horizontal axis (the front face climbs and rolls over the top) and boils
    # slowly (drifts through the noise volume), so the surface keeps changing without stretching.
    th = 1.1 * tau
    s = 1.0 / R
    ux, uy, uz = qx * s, qy * s, qz * s
    px = ux
    py = uy * math.cos(th) - uz * math.sin(th)
    pz = uy * math.sin(th) + uz * math.cos(th) + 0.35 * tau
    big = nz.fbm(px, py, pz, octaves=2, freq=0.16)  # large lobes: the ball is lumpy, not a sphere
    billow = np.abs(nz.fbm(px + 1.7, py, pz, octaves=3, freq=0.32)) * 2.0 - 0.45  # cauliflower bulges
    fine = nz.fbm(px + 3.1, py, pz, octaves=5, freq=0.6, ridged=True)  # sharp ridged turbulence on the surface
    disp = np.minimum(R * (0.3 * big + 0.2 * billow + 0.09 * fine), 0.4 * R)
    sd = R + disp - r
    edge = 0.012 + 0.05 * tau**2
    rho = smoothstep(-edge, edge, sd) * (0.8 + 0.4 * (0.5 + 0.5 * fine))
    # Late on the soot thins and loosens into smoke: lower density, soft noise erosion (smooth, no flakes).
    m = 0.5 + 0.5 * nz.fbm(px * 0.8 + 7.0, py * 0.8, pz * 0.8, octaves=3, freq=0.3)
    erode = smoothstep(0.55, 1.0, tau) * 1.05
    rho *= smoothstep(erode - 0.25, erode + 0.25, m + 0.1)
    rho *= 1.0 - 0.6 * smoothstep(0.45, 1.0, tau)
    # Temperature: the whole ball is white-hot at first; then the core shrinks inside a dark soot shell and hot
    # licks roll out through it; it cools to soot by about two thirds of the clip.
    tn = nt.fbm(px, py - 0.6 * tau, pz, octaves=4, freq=0.33)
    rc = R * (1.08 - 0.7 * smoothstep(0.03, 0.55, tau)) + R * 0.5 * tn * smoothstep(0.02, 0.15, tau)
    temp = smoothstep(-0.2 * R, 0.4 * R, rc - r) * (1.0 - 0.9 * smoothstep(0.35, 0.72, tau))
    temp *= 0.8 + 0.2 * (0.5 + 0.5 * fine)
    full_rho = np.zeros(x.shape, np.float32)
    full_rho[act] = rho
    light = light_from_top(full_rho, 8.0)[act]
    soot = 0.02 + 0.09 * light + 0.025 * (0.5 + 0.5 * fine)
    hot = 0.12 + 0.88 * temp**0.8  # deep red, dull orange, yellow, white-hot: a continuous blackbody run
    w = smoothstep(0.0, 0.25, temp)
    lum = soot * (1 - w) + hot * w
    sig = np.zeros(x.shape, np.float32)
    sig[act] = rho * (70.0 - 45.0 * smoothstep(0.4, 1.0, tau))
    L = np.zeros(x.shape, np.float32)
    L[act] = lum
    c, a = march(sig, L)
    a = a * (1.0 - smoothstep(0.88, 1.0, tau))  # guarantees an empty last frame (no pop)
    return c, a


# --------------------------------------------------------------------------------------------- smoke plume

# Lobes of the plume: (birth time, x offset, final climb, size). The first lobe climbs highest and is the biggest (the
# rolling head); later lobes stack under it, so the plume is a column, taller than wide, not a round puff.
PLUME = [(0.0, 0.0, 1.0, 1.15), (0.07, 0.06, 0.78, 1.0), (0.15, -0.07, 0.58, 0.9), (0.24, 0.04, 0.4, 0.8), (0.34, -0.03, 0.22, 0.7)]


def smoke_frame(i: int):
    tau = i / (FRAMES - 1)
    nz = Noise(SEEDS["smoke_plume"])
    x, y, z = grid()
    sd = np.full(x.shape, -1.0, np.float32)
    for t0, ox, climb, size in PLUME:
        if tau < t0:
            continue
        u = tau - t0
        rr = size * (0.08 + 0.23 * (1 - math.exp(-u / 0.3)) + 0.05 * u)
        cy = -0.5 + 0.78 * climb * (1 - math.exp(-u / 0.42))
        cx = ox * (1 + u) + 0.04 * math.sin(3.0 * u + 7 * t0)
        d = rr - np.sqrt((x - cx) ** 2 + ((y - cy) / 1.05) ** 2 + z**2)
        k = 0.1  # smooth union: the lobes merge into one mass
        h = np.clip(0.5 + 0.5 * (d - sd) / k, 0, 1)
        sd = sd * (1 - h) + d * h + k * h * (1 - h)
    act = sd > -0.3
    xa, ya, za = x[act], y[act], z[act]
    rise = 0.4 * tau
    billow = np.abs(nz.fbm(xa * 1.2, ya * 1.2 - rise, za * 1.2, octaves=3, freq=0.4)) * 2 - 0.45  # cauliflower
    fine = nz.fbm(xa * 1.2 + 4.0, ya * 1.2 - rise * 1.3, za * 1.2, octaves=4, freq=1.0)
    d = sd[act] + 0.08 * billow + 0.03 * fine
    rho = smoothstep(-0.06, 0.1, d) * (0.55 + 0.45 * (0.5 + 0.5 * fine))
    # Thins out over the second half: density falls smoothly, large soft holes open (no specks, no pop).
    fade = smoothstep(0.4, 1.0, tau)
    m = 0.5 + 0.5 * nz.fbm(xa * 0.9 + 9.0, ya * 0.9 - rise, za * 0.9, octaves=2, freq=0.35)
    rho *= smoothstep(fade * 1.1 - 0.35, fade * 1.1 + 0.15, m)
    rho *= 1.0 - 0.7 * fade
    full = np.zeros(x.shape, np.float32)
    full[act] = rho
    light = light_from_top(full, 5.0)[act]
    lum = 0.18 + 0.72 * light + 0.05 * fine
    sig = np.zeros(x.shape, np.float32)
    sig[act] = rho * 24.0
    L = np.zeros(x.shape, np.float32)
    L[act] = lum
    c, a = march(sig, L)
    a = a * (1.0 - smoothstep(0.9, 1.0, tau))
    return c, a


# --------------------------------------------------------------------------------------------- debris burst

ORIGIN = (0.0, -0.42)


def jets(seed: int):
    """Dust jets thrown up and out in a fan: direction, length, width; varied so the crown is not symmetric."""
    rng = np.random.default_rng(seed)
    out = []
    for k in range(8):
        ang = -1.2 + 2.4 * (k + rng.uniform(0.1, 0.9)) / 8  # spread over the fan, jittered
        tilt = rng.uniform(-0.35, 0.35)
        d = np.array([math.sin(ang), math.cos(ang), tilt])
        d /= np.linalg.norm(d)
        out.append(dict(d=d, length=rng.uniform(0.5, 0.82) * (1.0 - 0.12 * abs(ang)), width=rng.uniform(0.012, 0.026)))
    return out


def chips(seed: int):
    """Angular chips: launch velocity (fitted to stay in the safe area), size, spin, shape (a 4-6 sided polygon)."""
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(26):
        ang = rng.uniform(-1.2, 1.2)
        spd = rng.uniform(0.7, 1.5)
        n = int(rng.integers(4, 7))
        a = np.sort(rng.uniform(0, 2 * math.pi, n))
        rad = rng.uniform(0.45, 1.0, n)
        ch = dict(
            v=(math.sin(ang) * spd, math.cos(ang) * spd),
            size=rng.uniform(0.018, 0.04),
            spin=rng.uniform(-12, 12),
            rot=rng.uniform(0, 6.28),
            poly=np.stack([np.cos(a) * rad, np.sin(a) * rad], 1),
            lum=rng.uniform(0.12, 0.3),
            life=rng.uniform(0.4, 0.62),
        )
        # a chip dies when it falls back to the ground
        for t in np.linspace(0.02, ch["life"], 40):
            if chip_pos(ch, t)[1] < ORIGIN[1] - 0.04:
                ch["life"] = float(t)
                break
        # scale the launch so the whole arc stays inside the safe area
        for _ in range(8):
            reach = max(max(abs(p[0]), p[1]) for p in (chip_pos(ch, t) for t in np.linspace(0, ch["life"], 24)))
            if reach <= EXTENT - 0.06:
                break
            ch["v"] = (ch["v"][0] * 0.9, ch["v"][1] * 0.9)
        out.append(ch)
    return out


def chip_pos(ch, t: float):
    """Ballistic arc with drag; t in clip time units (the whole clip is ~1.6 s)."""
    T = t * 1.6
    drag = 1.6
    f = (1 - math.exp(-drag * T)) / drag
    vx, vy = ch["v"]
    return ORIGIN[0] + vx * f, ORIGIN[1] + vy * f - 0.5 * 0.9 * T * T


def poly_mask(px: np.ndarray, py: np.ndarray, poly: np.ndarray) -> np.ndarray:
    inside = np.ones(px.shape, bool)
    n = len(poly)
    for k in range(n):
        x0, y0 = poly[k]
        x1, y1 = poly[(k + 1) % n]
        inside &= (x1 - x0) * (py - y0) - (y1 - y0) * (px - x0) >= 0
    return inside


def debris_frame(i: int):
    tau = i / (FRAMES - 1)
    nz = Noise(SEEDS["debris_burst"])
    x, y, z = grid()
    qx, qy, qz = x - ORIGIN[0], y - ORIGIN[1], z
    act = (np.abs(qx) < EXTENT) & (qy > -0.3) & (qy < EXTENT - ORIGIN[1])
    qx, qy, qz = qx[act], qy[act], qz[act]
    burst = 1 - math.exp(-tau / 0.07)
    detail = nz.fbm(qx * 2.0 + 5.0, qy * 2.0 - 0.25 * tau, qz * 2.0, octaves=4, freq=0.6)
    streak = nz.fbm(qx * 1.4, qy * 1.4, qz * 1.4, octaves=4, freq=0.9, ridged=True)
    rho = np.zeros(qx.shape, np.float32)
    # Jets: a dense head that flies out fast and a thinner trail back to the origin; each widens and sags as it slows.
    for j in jets(SEEDS["debris_burst"]):
        L = j["length"] * (0.15 + 0.85 * burst + 0.1 * tau)
        d = j["d"]
        sag = 0.3 * tau**1.5 * L
        sy = qy + sag * np.clip((qx * d[0] + qz * d[2]) / max(L, 1e-3), 0, 1) ** 2  # bend the jet down
        s = np.clip(qx * d[0] + sy * d[1] + qz * d[2], 0, None)
        px, py, pz = qx - s * d[0], sy - s * d[1], qz - s * d[2]
        perp = np.sqrt(px * px + py * py + pz * pz)
        along = s / max(L, 1e-3)
        w = j["width"] * (0.6 + 1.2 * along) * (1 + 1.3 * tau) * (0.75 + 0.5 * (0.5 + 0.5 * detail))
        body = np.exp(-((perp / w) ** 2)) * smoothstep(1.05, 0.8, along + 0.12 * detail)
        head = 0.35 + 0.65 * smoothstep(0.3, 0.9, along) * (1 - tau) + 0.5 * tau
        rho = np.maximum(rho, body * head)
    rho *= 0.65 + 0.7 * (0.5 + 0.5 * streak)
    # Ground roll: a low flattened ring of dust that spreads out sideways and lingers.
    rr = 0.05 + 0.38 * (1 - math.exp(-tau / 0.2))
    hgt = 0.04 + 0.1 * tau
    ring = np.sqrt(qx * qx + qz * qz)
    lumps = nz.fbm(qx * 1.6 + 2.0, qy * 1.6, qz * 1.6, octaves=3, freq=0.5)
    roll = np.exp(-(((ring - rr * 0.65) / (rr * 0.45)) ** 2)) * np.exp(-(((qy - 0.03 - 0.05 * lumps) / hgt) ** 2))
    roll = smoothstep(0.25, 0.6, roll * (1.0 + 0.6 * lumps))  # billowy lumps with rounded tops and undersides
    roll *= smoothstep(0.0, 0.12, tau) * 0.7
    rho = np.maximum(rho, roll)
    # Fades by thinning, with broad soft holes.
    fade = smoothstep(0.3, 1.0, tau)
    m = 0.5 + 0.5 * nz.fbm(qx * 0.9 + 11.0, qy * 0.9, qz * 0.9, octaves=2, freq=0.35)
    rho *= smoothstep(fade * 1.1 - 0.35, fade * 1.1 + 0.15, m)
    rho *= 1.0 - 0.6 * fade
    full = np.zeros(x.shape, np.float32)
    full[act] = rho
    light = light_from_top(full, 6.0)[act]
    lum = 0.22 + 0.68 * light + 0.06 * detail
    sig = np.zeros(x.shape, np.float32)
    sig[act] = rho * (50.0 - 25.0 * tau)
    Lm = np.zeros(x.shape, np.float32)
    Lm[act] = lum
    c, a = march(sig, Lm)
    # Chips: dark angular polygons with a short motion streak, lit on top, gone before the end.
    lin = (np.arange(CELL, dtype=np.float32) + 0.5) / CELL * 2 - 1
    yy, xx = np.meshgrid(-lin, lin, indexing="ij")
    for ch in chips(SEEDS["debris_burst"]):
        if tau > ch["life"]:
            continue
        life_a = 1 - smoothstep(ch["life"] - 0.12, ch["life"], tau)
        for s in range(4, -1, -1):  # motion streak: older sub-positions first, fainter
            ts = max(0.0, tau - s * 0.8 / (FRAMES - 1) / 4)
            cx, cy = chip_pos(ch, ts)
            rot = ch["rot"] + ch["spin"] * ts
            cs, sn = math.cos(rot), math.sin(rot)
            p = ch["poly"] * ch["size"] * (0.5 + 0.5 * smoothstep(0.0, 0.06, ts))
            p = np.stack([p[:, 0] * cs - p[:, 1] * sn + cx, p[:, 0] * sn + p[:, 1] * cs + cy], 1)
            c0, c1 = int((p[:, 0].min() + 1) / 2 * CELL) - 1, int((p[:, 0].max() + 1) / 2 * CELL) + 2
            r0, r1 = int((1 - p[:, 1].max()) / 2 * CELL) - 1, int((1 - p[:, 1].min()) / 2 * CELL) + 2
            c0, r0, c1, r1 = max(c0, 0), max(r0, 0), min(c1, CELL), min(r1, CELL)
            if c1 <= c0 or r1 <= r0:
                continue
            sx, sy = xx[r0:r1, c0:c1], yy[r0:r1, c0:c1]
            msk = poly_mask(sx, sy, p).astype(np.float32)
            top = np.clip((sy - cy) / max(ch["size"], 1e-3) * 0.5 + 0.5, 0, 1)
            cl = ch["lum"] * (0.6 + 0.8 * top)
            k = msk * life_a * (1.0 if s == 0 else 0.25)
            aa = a[r0:r1, c0:c1]
            na = k + aa * (1 - k)
            c[r0:r1, c0:c1] = np.where(na > 1e-5, (cl * k + c[r0:r1, c0:c1] * aa * (1 - k)) / np.maximum(na, 1e-5), 0)
            a[r0:r1, c0:c1] = na
    a = a * (1.0 - smoothstep(0.88, 1.0, tau))
    return np.clip(c, 0, 1), np.clip(a, 0, 1)


# --------------------------------------------------------------------------------------------- atlas

FRAME_FN = {"fireball_burst": fireball_frame, "smoke_plume": smoke_frame, "debris_burst": debris_frame}


def render(job):
    name, i = job
    c, a = FRAME_FN[name](i)
    lin = (np.arange(CELL, dtype=np.float32) + 0.5) / CELL * 2 - 1
    yy, xx = np.meshgrid(-lin, lin, indexing="ij")
    outside = np.maximum(np.abs(xx), np.abs(yy)) > EXTENT
    leak = float(a[outside].max()) if outside.any() else 0.0
    a = a * border_mask()
    return i, c.astype(np.float32), a.astype(np.float32), leak


def build(name: str, workers: int):
    atlas = np.zeros((ROWS * CELL, COLS * CELL, 4), np.uint8)
    leaks = []
    with Pool(workers) as pool:
        for i, c, a, leak in pool.imap_unordered(render, [(name, i) for i in range(FRAMES)]):
            r, col = divmod(i, COLS)
            v = np.round(np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)  # sRGB-ish encoding of the grey value
            al = np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)
            v = np.where(al == 0, 0, v)  # clean RGB under zero alpha (smaller PNG, no fringe)
            cell = atlas[r * CELL : (r + 1) * CELL, col * CELL : (col + 1) * CELL]
            cell[..., 0] = cell[..., 1] = cell[..., 2] = v
            cell[..., 3] = al
            leaks.append(leak)
            if leak > 0.02:
                print(f"  frame {i}: alpha {leak:.3f} past the safe area")
    path = OUT / f"{name}.png"
    Image.fromarray(atlas, "RGBA").save(path, optimize=True)
    sha = hashlib.sha256(path.read_bytes()).hexdigest()
    prov = {
        "asset": path.name,
        "kind": f"procedural volumetric flipbook ({__doc__.split(chr(10))[0]}): {name}",
        "method": "procedural",
        "generator": {
            "script": SCRIPT,
            "tool": "Python + numpy + Pillow: tileable FFT noise, density fields, emission/absorption ray march; "
            "deterministic, no inputs",
            "args": ["--only", name],
        },
        "seed": SEEDS[name],
        "procedural": True,
        "output_licence": "CC0-1.0",
        "ai_generated": False,
        "date": "2026-12-07",
        "flipbook": {"cols": COLS, "rows": ROWS, "frames": FRAMES, "cell": CELL, "loop": False, "alpha": "straight"},
        "padding": f"content inside {EXTENT:.2f} of the half-cell (>= 10 % clear border per cell)",
        "sha256": sha,
    }
    (OUT / f"{name}.png.provenance.json").write_text(json.dumps(prov, indent=2) + "\n", encoding="utf-8")
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} KiB, max alpha past the safe area {max(leaks):.3f}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=NAMES)
    ap.add_argument("--workers", type=int, default=12)
    args = ap.parse_args()
    for name in [args.only] if args.only else NAMES:
        build(name, args.workers)


if __name__ == "__main__":
    main()
