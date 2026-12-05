# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Colour saturation of generated clips: mean HSV saturation over lit pixels (max channel > 0.12), all frames.

  uv run sat_metric.py clip1.mp4 clip2.mp4 ...   -> JSON {name: sat} on stdout
Pure black background is excluded, so the number describes the effect itself. 0 = grey, 1 = pure hue.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

W, H = 144, 80


def sat(mp4: Path) -> float:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255
    mx, mn = f.max(-1), f.min(-1)
    lit = mx > 0.12
    return float(((mx - mn)[lit] / mx[lit]).mean()) if lit.any() else 0.0


if __name__ == "__main__":
    out = {}
    for p in sys.argv[1:]:
        try:
            out[Path(p).stem] = round(sat(Path(p)), 3)
        except (subprocess.CalledProcessError, ValueError) as e:  # clip still being written, or broken
            print(p, e, file=sys.stderr)
    print(json.dumps(out, indent=0))
