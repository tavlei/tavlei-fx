"""Build the round-4 job files.

Stage A (jobs_r4_cfg.json): classifier-free guidance and negative prompts on the weak subjects. Same prompt as the
round-3 winner (variant a, read from ../2026-12-video-gen-r3/jobs_r3_stage1.json), same seeds 701/702, same resident
settings; only guidance and the negative prompt change. The round-3 clips of `<subject>_a` s701/s702 (guidance 1) are
the control, so every arm is a paired comparison on the same noise.
  g2d  guidance 2, Kandinsky 6 default negative prompt (no "negative" key)
  g2n  guidance 2, our negative prompt NEG
  g3n  guidance 3, NEG
  g5n  guidance 5, NEG (the pipeline default scale for the undistilled model)
Stage B (jobs_r4_mass.json): guidance 1, more seeds of the strong round-3 subjects (variant a) and five new families
written in the variant-a template.

Run: python build_jobs.py   -> jobs_r4_cfg.json, jobs_r4_mass.json, subjects.json
     python build_jobs.py stage2 <arm>  -> jobs_r4_cfg2.json (4 more seeds of one arm, the r3 stage-2 seeds 703-706)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
R3 = {j["id"]: j["prompt"] for j in json.loads((HERE.parent / "2026-12-video-gen-r3" / "jobs_r3_stage1.json").read_text(encoding="utf-8"))}
WEAK = {"steam_jet": "steam", "steam_puff": "steam", "snow_puff": "snow_leaves", "leaves_gust": "snow_leaves",
        "shockwave_ring": "shockwave_ring", "dark_smoke_puff": "smoke", "dark_smoke_column_loop": "smoke"}
NEG = ("camera motion, moving camera, zoom, pan, background, ground, floor, horizon, landscape, scenery, room, "
       "text, letters, watermark, logo, blur, out of focus, single blob, solid mass, smooth featureless shape, "
       "scene cut, worst quality, low quality, deformed")
ARMS = {"g2d": (2.0, None), "g2n": (2.0, NEG), "g3n": (3.0, NEG), "g5n": (5.0, NEG)}
S1, S2 = [701, 702], [703, 704, 705, 706]
STRONG = {"electric_arc_loop": "electric", "magic_rune_loop": "rune_loops", "fire_torch_loop": "fire_loops",
          "candle_flame_loop": "fire_loops", "toon_fire_loop": "fire_loops", "campfire_loop": "fire_loops"}
MASS_SEEDS = list(range(707, 715))
NEW_SEEDS = list(range(701, 707))

FAR3 = "Seen from far away, the whole effect stays inside the middle third of a large empty frame, with wide black margins on all four sides."
TAIL = "One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void."
LOOP_A = "The motion repeats steadily at constant size, the last second looks like the first."
REAL = "Photorealistic volumetric simulation, high-speed footage"
MAGIC = "Photorealistic glowing magical energy effect"
# name: (group, loop, style, element, events, detail) -- variant-a template of round 3
NEW = {
    "heal_sparkles_loop": ("heal_sparkles", True, MAGIC,
        "many tiny separate green and pale gold sparkles and small soft glowing motes rising gently around an empty centre",
        "The sparkles drift upward in a loose column, each one twinkles, grows faint and vanishes before the top edge while new ones appear at the bottom.",
        "Distinct pin-point lights with dark gaps between them, soft green glow, no solid shape."),
    "portal_swirl_loop": ("portal", True, MAGIC,
        "a round swirling portal seen from the front, a spiral of many separate glowing violet and blue streaks circling a dark empty centre",
        "The streaks spiral steadily inward around the centre, small sparks spin off the outer edge and fade.",
        "Thin bright streaks with dark gaps between them, soft violet glow, the centre stays black."),
    "ice_shards_burst": ("ice_shards", False, REAL,
        "about thirty sharp translucent pale-blue ice shards, each a separate clear crystal with bright edges, bursting outward from one point",
        "First a small flash of frost at the centre, then the shards fly outward in all directions and spin slowly, finally they shrink and disappear completely into the black.",
        "Each shard clearly shaped with sharp facets and a cold rim light, fine frost dust, large dark gaps between the shards."),
    "poison_bubbles_loop": ("poison_bubbles", True, REAL,
        "a cluster of separate round toxic green bubbles rising from one point, each bubble a thin glossy shell with a bright rim highlight",
        "Bubbles of different sizes rise slowly, wobble and pop into tiny green droplets, new bubbles keep rising from the same point.",
        "Glossy translucent shells, faint green glow inside, dark gaps between the bubbles."),
    "holy_rays_loop": ("holy_rays", True, MAGIC,
        "a fan of soft golden-white light rays shining down from one bright point at the top of the effect, separate rays with dark gaps between them, tiny gold motes drifting in the light",
        "The rays shimmer and slowly sway, their brightness breathes gently, the motes drift down and fade.",
        "Soft-edged separate beams, warm gold glow, the space between the rays stays dark."),
}


def new_prompt(style, loop, el, ev, det):
    return f"{style}: {el}. {FAR3} {ev} {LOOP_A if loop else ''} {det} {TAIL}".replace("  ", " ")


def cfg_job(subj, arm, seeds):
    g, neg = ARMS[arm]
    j = {"id": f"{subj}_r4{arm}", "seeds": seeds, "prompt": R3[f"{subj}_a"], "guidance": g}
    if neg:
        j["negative"] = neg
    return j


def dump(name, jobs):
    (HERE / name).write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(name, len(jobs), "prompts,", sum(len(j["seeds"]) for j in jobs), "clips")


def main():
    if len(sys.argv) > 2 and sys.argv[1] == "stage2":
        dump("jobs_r4_cfg2.json", [cfg_job(s, sys.argv[2], S2) for s in WEAK])
        return
    dump("jobs_r4_cfg.json", [cfg_job(s, arm, S1) for s in WEAK for arm in ARMS])
    mass = [{"id": f"{s}_a", "seeds": MASS_SEEDS, "prompt": R3[f"{s}_a"]} for s in STRONG]
    mass += [{"id": f"{k}_a", "seeds": NEW_SEEDS, "prompt": new_prompt(v[2], v[1], *v[3:])} for k, v in NEW.items()]
    dump("jobs_r4_mass.json", mass)
    subj = {s: {"group": g, "stage": "cfg"} for s, g in WEAK.items()}
    subj |= {s: {"group": g, "stage": "mass"} for s, g in STRONG.items()}
    subj |= {k: {"group": v[0], "stage": "new"} for k, v in NEW.items()}
    (HERE / "subjects.json").write_text(json.dumps(subj, indent=1) + "\n", encoding="utf-8")


main()
