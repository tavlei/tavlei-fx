"""Cut every v6 clip (Jev-usable or not, so a human can look at all of them) into an 8x8 atlas with atlas_batch.py's
settings; loops without --tail-fade (the v5 lesson: a faded loop is not a loop).
  python atlas_v6.py <raw dir> <gallery dir> <gen name> <out dir> [crop px]
With a crop larger than the clip height (e.g. 576, the clip width) the frame is padded with black: wide effects stay whole.
"""
import subprocess
import sys
from pathlib import Path

TOOLS = Path(__file__).resolve().parents[3] / "tools/textures/video"
sys.path.insert(0, str(TOOLS))
import atlas_batch as ab  # noqa: E402
import json  # noqa: E402

raw, gallery, gen, out = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], Path(sys.argv[4])
crop = sys.argv[5] if len(sys.argv) > 5 else None
out.mkdir(parents=True, exist_ok=True)
for d in sorted(raw.glob("*_s*")):
    if not (d / "meta.json").exists() or (out / f"{d.name}.png").exists():
        continue
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    nf = int(meta.get("num_frames", 65))
    loop = ab.is_loop(d.name)
    a = ab.args_for(d, out / d.name, gen, nf, loop, TOOLS / "clip_to_flipbook.py", ab.source_of(d, gallery / gen))
    if crop:
        a += ["--crop", crop]
    if loop:
        i = a.index("--tail-fade")
        del a[i:i + 2]
    r = subprocess.run(a, capture_output=True, text=True)
    print(d.name, "ok" if r.returncode == 0 else r.stderr[-300:], flush=True)
