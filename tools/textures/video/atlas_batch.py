"""Turn every Jev-usable clip of a raw generation folder into an 8x8 atlas with the v2 soft key.

  python atlas_batch.py --raw C:/tavlei-gen/raw/k6_r2 --jev C:/tavlei-gen/clips/kandinsky6-lite \
      --out C:/tavlei-gen/atlases/kandinsky6-lite --gen kandinsky6-lite [--tool path/to/clip_to_flipbook.py] [--rm-frames]

Per clip dir `<id>_s<seed>` (frames/, meta.json) with `<jev>/<id>_s<seed>.jev.json` verdict `usable` it writes
`<out>/<id>_s<seed>.png|.json|.provenance.json`. Ids ending in `_loop` are cut as loops (crossfade). `--rm-frames`
deletes the raw frames of every judged clip once handled (the mp4 stays). Skips atlases that already exist.
Settings are starting points, not targets (see clip_to_flipbook.py).
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOFT = ["--key", "soft", "--black", "0.09", "--knee", "0.3", "--shade", "0.3", "--border-fade", "0.4", "--follow", "1.0", "--tail-fade", "0.5"]


def args_for(d: Path, out: Path, gen: str, nf: int, loop: bool, tool: Path) -> list[str]:
    a = ["uv", "run", "--python", "3.12", str(tool), str(d / "frames"), "--out", str(out), "--meta", str(d / "meta.json"), "--name", f"{gen}_{d.name}", *SOFT]
    if loop:
        a += ["--start", "2", "--end", str(nf - 10), "--loop", "--crossfade", "8"]
    else:
        a += ["--start", "0", "--end", str(nf)]
    return a


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", type=Path, required=True)
    ap.add_argument("--jev", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--gen", default="kandinsky6-lite")
    ap.add_argument("--tool", type=Path, default=HERE / "clip_to_flipbook.py")
    ap.add_argument("--rm-frames", action="store_true")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    made = 0
    for d in sorted(a.raw.glob("*_s*")):
        jf = a.jev / f"{d.name}.jev.json"
        if not jf.exists() or not (d / "meta.json").exists():
            continue
        verdict = json.loads(jf.read_text(encoding="utf-8")).get("verdict")
        target = a.out / d.name
        if verdict == "usable" and not target.with_suffix(".png").exists():
            meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
            r = subprocess.run(args_for(d, target, a.gen, int(meta.get("num_frames", 65)), d.name.rsplit("_s", 1)[0].endswith("_loop"), a.tool),
                               capture_output=True, text=True)
            print(d.name, "ok" if r.returncode == 0 else r.stderr[-300:], flush=True)
            made += r.returncode == 0
            if r.returncode != 0:
                continue  # keep the frames for a retry
        if a.rm_frames and (verdict != "usable" or target.with_suffix(".png").exists()):
            shutil.rmtree(d / "frames", ignore_errors=True)
    print("atlases made", made)
    return 0


if __name__ == "__main__":
    sys.exit(main())
