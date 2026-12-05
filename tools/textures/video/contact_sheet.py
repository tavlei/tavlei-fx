# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy", "imageio", "imageio-ffmpeg", "av"]
# ///
"""Contact sheets from mp4 clips (8 frames on #101014), and side-by-side sheets of several clips.

  uv run contact_sheet.py one clip.mp4 out.jpg [--frames 8] [--width 320]
  uv run contact_sheet.py sbs out.jpg --row "Kandinsky Lite=a.mp4" --row "Wan=b.mp4" [--frames 8] [--width 240]
  uv run contact_sheet.py atlas out.png --row "before=old.png:8x8" --row "after=new.png:8x8" [--frames 8] [--width 160]
      (flipbook atlases, straight alpha, composited over mid grey and over dark: halos and fringes show on grey)
"""

from __future__ import annotations

import argparse
from pathlib import Path

import imageio.v3 as iio
import numpy as np
from PIL import Image, ImageDraw

BG = (16, 16, 20)


def sample_frames(path: Path, n: int, width: int) -> list[Image.Image]:
    frames = iio.imread(path, plugin="pyav")
    idx = np.linspace(0, len(frames) - 1, n).round().astype(int)
    out = []
    for i in idx:
        im = Image.fromarray(frames[i])
        out.append(im.resize((width, round(im.height * width / im.width))))
    return out


GREY = (128, 128, 128)
DARK = (26, 26, 30)


def atlas_frames(path: Path, cols: int, rows: int, n: int, width: int, bg: tuple[int, int, int]) -> list[Image.Image]:
    """n evenly spaced cells of a straight-alpha atlas, alpha-composited over `bg`."""
    a = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255.0
    h, w = a.shape[0] // rows, a.shape[1] // cols
    out = []
    for i in np.linspace(0, cols * rows - 1, n).round().astype(int):
        r, c = divmod(int(i), cols)
        cell = a[r * h : (r + 1) * h, c * w : (c + 1) * w]
        comp = cell[..., :3] * cell[..., 3:4] + np.array(bg, np.float32) / 255.0 * (1.0 - cell[..., 3:4])
        out.append(Image.fromarray(np.clip(comp * 255.0 + 0.5, 0, 255).astype(np.uint8)).resize((width, width), Image.LANCZOS))
    return out


def sheet(rows: list[tuple[str, list[Image.Image]]], label_h: int = 18) -> Image.Image:
    cw, ch = rows[0][1][0].size
    cols = max(len(f) for _, f in rows)
    img = Image.new("RGB", (cw * cols, (ch + label_h) * len(rows)), BG)
    d = ImageDraw.Draw(img)
    for r, (label, fs) in enumerate(rows):
        y = r * (ch + label_h)
        d.text((4, y + 3), label, fill=(220, 220, 220))
        for c, f in enumerate(fs):
            img.paste(f.resize((cw, ch)), (c * cw, y + label_h))
    return img


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    one = sub.add_parser("one")
    one.add_argument("clip", type=Path)
    one.add_argument("out", type=Path)
    one.add_argument("--frames", type=int, default=8)
    one.add_argument("--width", type=int, default=320)
    sbs = sub.add_parser("sbs")
    sbs.add_argument("out", type=Path)
    sbs.add_argument("--row", action="append", required=True, help="label=clip.mp4")
    sbs.add_argument("--frames", type=int, default=8)
    sbs.add_argument("--width", type=int, default=240)
    at = sub.add_parser("atlas")
    at.add_argument("out", type=Path)
    at.add_argument("--row", action="append", required=True, help="label=atlas.png:COLSxROWS")
    at.add_argument("--frames", type=int, default=8)
    at.add_argument("--width", type=int, default=160)
    a = ap.parse_args()
    if a.cmd == "atlas":
        rows = []
        for r in a.row:
            label, _, rest = r.partition("=")
            p, _, grid = rest.rpartition(":")
            cols, rws = (int(x) for x in grid.lower().split("x"))
            for name, bg in (("grey", GREY), ("dark", DARK)):
                rows.append((f"{label} / {name}", atlas_frames(Path(p), cols, rws, a.frames, a.width, bg)))
        img = sheet(rows)
    elif a.cmd == "one":
        img = sheet([(a.clip.stem, sample_frames(a.clip, a.frames, a.width))])
    else:
        rows = []
        for r in a.row:
            label, _, p = r.partition("=")
            rows.append((label, sample_frames(Path(p), a.frames, a.width)))
        img = sheet(rows)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    img.save(a.out, quality=82)
    print(a.out, img.size)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
