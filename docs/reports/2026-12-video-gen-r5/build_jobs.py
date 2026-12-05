"""Build the round-5 job files.

Stage A (jobs_r5_sat.json): fix the g3n over-saturation. Same prompt as round 3/4 (variant a), seeds 701-704, paired
against the round-4 g3n clips (`<subject>_r4g3n_s70x`, guidance 3 + NEG). Arms:
  g3s   guidance 3,   NEG + SAT (desaturating negative)
  g25n  guidance 2.5, NEG
  g25s  guidance 2.5, NEG + SAT
dust_burst had no g3n run in round 4, so its g3n control runs here too (`dust_burst_r4g3n`, same id scheme).
Stage A2 (jobs_r5_sat2.json, after stage A showed that the SAT negative and guidance 2.5 barely lower saturation):
  g2s   guidance 2, NEG + SAT
  g25m  guidance 2.5, NEG + SAT, the prompt's colour words replaced by MONO ("monochrome ... no colour"); dust gets MUTED
Stage B (jobs_r5_ringleaves.json): new wordings for the shockwave ring and the leaves, guidance 3 + NEG, seeds 701-702.
Stage C (jobs_r5_new.json): eight families the toon catalog lacks as generated flipbooks, seeds 701-705.
  `python build_jobs.py new <real_arm> <magic_arm>` picks the settings per group (arms: g1, g3n, g3s, g25n, g25s).

Run: python build_jobs.py          -> jobs_r5_sat.json, jobs_r5_ringleaves.json, subjects.json
     python build_jobs.py sat2      -> jobs_r5_sat2.json
     python build_jobs.py new g25s g1 -> jobs_r5_new.json (and adds the new subjects to subjects.json)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
R3 = {j["id"]: j["prompt"] for j in json.loads((HERE.parent / "2026-12-video-gen-r3" / "jobs_r3_stage1.json").read_text(encoding="utf-8"))}
NEG = ("camera motion, moving camera, zoom, pan, background, ground, floor, horizon, landscape, scenery, room, "
       "text, letters, watermark, logo, blur, out of focus, single blob, solid mass, smooth featureless shape, "
       "scene cut, worst quality, low quality, deformed")  # round 4, unchanged
SAT = "oversaturated, neon colours, vivid colour, saturated colour, strong colour cast, colour tint"
ARMS = {"g1": (1.0, None), "g3n": (3.0, NEG), "g3s": (3.0, f"{NEG}, {SAT}"), "g25n": (2.5, NEG), "g25s": (2.5, f"{NEG}, {SAT}"),
        "g2s": (2.0, f"{NEG}, {SAT}"), "g25m": (2.5, f"{NEG}, {SAT}")}
MONO = "Monochrome black-and-white footage, neutral grey tones only, no colour."
MUTED = "Muted natural colours, desaturated, documentary footage."
DECOLOUR = {", with a faint blue tint": "", " with a grey-blue tint": "", " with a faint blue tint": "", "soft cool light": "soft light"}


def neutral(subject, p):
    for a, b in DECOLOUR.items():
        p = p.replace(a, b)
    return p.replace(" One continuous", f" {MUTED if subject == 'dust_burst' else MONO} One continuous").replace("  ", " ")
SAT_SUBJ = {"steam_jet": "steam", "steam_puff": "steam", "snow_puff": "snow", "dark_smoke_puff": "smoke",
            "dark_smoke_column_loop": "smoke", "dust_burst": "dust"}
SA, SB, SC = [701, 702, 703, 704], [701, 702], [701, 702, 703, 704, 705]

FAR3 = "Seen from far away, the whole effect stays inside the middle third of a large empty frame, with wide black margins on all four sides."
TAIL = "One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void."
LOOP_A = "The motion repeats steadily at constant size, the last second looks like the first."
REAL = "Photorealistic volumetric simulation, high-speed footage"
MAGIC = "Photorealistic glowing magical energy effect"
TOON = "Japanese 2D animation effect, flat colour bands, hand-drawn"

# Stage B: id -> (group, style, element, events, detail)
RING_LEAVES = {
    "shockwave_ring_r5v1": ("shockwave_ring", "Photorealistic glowing energy shockwave",
        "a thin bright ring expanding outward from one point, hollow dark centre",
        "First a tiny bright point appears, then the thin bright ring expands outward, the ring gets thinner and fainter as it grows, finally it disappears completely into the black.",
        "A single crisp thin circular line of white-blue light, the inside of the ring stays completely dark."),
    "shockwave_ring_r5v2": ("shockwave_ring", "Photorealistic high-speed footage, seen from directly above",
        "a single thin circular ripple of white light spreading outward like a wave on still dark water, hollow dark centre",
        "The ripple starts as a small circle and expands steadily outward, the line gets thinner and dimmer as it grows, finally it fades completely into the black.",
        "One thin sharp bright circle, nothing inside it, nothing outside it."),
    "shockwave_ring_r5v3": ("shockwave_ring", TOON,
        "a thin bright white circle outline expanding outward, hollow dark centre, like a cartoon impact shockwave",
        "First a small white flash, then the thin circle outline grows outward fast, the line gets thinner as it grows and breaks into short dashes, finally the dashes vanish completely into the black.",
        "Clean thin white line, flat colour, the inside of the circle stays black."),
    "shockwave_ring_r5v4": ("shockwave_ring", "Photorealistic glowing energy shockwave, seen at an angle from above",
        "a flat thin bright ring of pale light lying on an invisible plane, expanding outward, hollow dark centre, drawn as an ellipse",
        "The ellipse-shaped ring expands outward from the centre, the ring gets thinner and fainter as it grows, faint sparks trail behind its edge, finally it disappears completely into the black.",
        "A thin bright band with a sharp outer edge and a soft inner edge, dark empty centre."),
    "leaves_gust_r5v1": ("leaves", REAL,
        "about fifteen separate flat leaf shapes tumbling in a gust of wind, green and golden autumn leaves",
        "The leaves blow in from one side, tumble and flip over in the air as they cross the frame, finally they drift out and disappear completely into the black.",
        "Separate flat leaf shapes, each clearly outlined, dark gaps between them, soft warm side light."),
    "leaves_gust_r5v2": ("leaves", TOON,
        "about twelve separate flat orange, yellow and green leaf shapes with dark outlines swirling in a gust of wind",
        "The leaves spin up from one point, tumble around each other in a loose swirl, finally they fly apart and vanish completely into the black.",
        "Flat colour leaf shapes, hard outlines, large dark gaps between the leaves."),
    "leaves_gust_r5v3": ("leaves", REAL,
        "eight separate golden maple leaves lit from the side, each a flat leaf shape with a bright rim, tumbling slowly",
        "The leaves rise from one point, flutter and turn over and over, then fall and fade completely into the black.",
        "Each leaf clearly shaped and separate, dark gaps, no blur, no dust."),
    "leaves_gust_r5v4": ("leaves", REAL,
        "a loose spiral of separate flat green leaves carried by a whirlwind, each leaf tumbling on its own",
        "The leaves circle around an empty centre and climb upward, spinning and flipping, finally they spread out and disappear completely into the black.",
        "Separate flat leaf shapes, dark gaps between them, nothing in the centre of the spiral."),
}

# Stage C: name -> (group, kind, loop, style, element, events, detail); kind picks real_arm or magic_arm (heal sparkles were weak at g1 in round 4, so "real")
NEW = {
    "water_splash_burst": ("water", "real", False, REAL,
        "a splash of clear water thrown up from one point, a crown of separate droplets and thin streams",
        "First a small splash rises from the centre, then it opens into a crown of droplets that fly outward and arc down, finally the droplets fall and disappear completely into the black.",
        "Clear glossy droplets with bright highlights, pale blue-white, dark gaps between the drops."),
    "blood_burst": ("blood", "real", False, REAL,
        "a burst of dark red liquid droplets and short splatter streaks thrown outward from one point",
        "First a small splash leaves the centre, then the droplets fly outward in all directions and stretch into streaks, finally they fall and disappear completely into the black.",
        "Glossy deep red droplets with small highlights, separate drops, dark gaps between them."),
    "poison_gas_puff": ("poison_gas", "real", False, REAL,
        "a puff of sickly yellow-green poison gas made of several separate rolling curls",
        "First a small dense puff leaves the centre, then it unfolds into slow heavy curls with dark gaps between them, finally it thins into wisps and disappears completely into the black.",
        "Murky green translucent curls, soft top light, fine wispy edges, no bright core."),
    "heal_sparkle_burst": ("heal_sparkles", "real", False, MAGIC,
        "a burst of many tiny separate green and pale gold sparkles bursting outward from one point",
        "First a small soft green flash, then the sparkles burst outward and twinkle, finally they slow down, drift upward and fade completely into the black.",
        "Distinct pin-point lights with dark gaps between them, soft green glow, no solid shape."),
    "void_tendrils_loop": ("void", "magic", True, MAGIC,
        "several thin dark purple shadowy tendrils writhing outward from a small dark core, edged with a faint violet glow",
        "The tendrils curl, reach outward and pull back slowly like smoke-like tentacles, faint violet sparks drift off their tips.",
        "Thin separate tendrils with violet rim light, dark gaps between them."),
    "wind_gust_burst": ("wind", "real", False, TOON,
        "a gust of wind drawn as several thin curved white streak lines sweeping across",
        "The streak lines sweep in from the left, curl at their ends and stretch out, finally they thin out and vanish completely into the black.",
        "Thin clean white curved lines with dark gaps between them, a few tiny specks of dust."),
    "fireball_explosion_burst": ("fireball", "real", False, REAL,
        "an explosion fireball of bright orange and yellow flame with rolling black-edged curls",
        "First a bright flash at the centre, then the fireball swells outward in rolling flame curls, finally it darkens into thin smoke and disappears completely into the black.",
        "Bright hot core turning to orange and dark red at the edges, separate rolling curls, wispy edges."),
    "magic_projectile_trail_loop": ("projectile", "magic", True, MAGIC,
        "a glowing blue-white magic bolt flying from left to right through the middle of the frame, leaving a trail of separate fading sparks and a thin streak",
        "The bolt crosses the frame steadily, the trail of sparks stretches behind it and fades, a new bolt follows the same path.",
        "Bright small head, thin tapering trail, tiny sparks with dark gaps."),
}


def prompt(style, loop, el, ev, det):
    return f"{style}: {el}. {FAR3} {ev} {LOOP_A if loop else ''} {det} {TAIL}".replace("  ", " ")


def arm_job(jid, p, arm, seeds):
    g, neg = ARMS[arm]
    j = {"id": jid, "seeds": seeds, "prompt": p}
    if g > 1.0:
        j |= {"guidance": g, "negative": neg}
    return j


def dump(name, jobs):
    (HERE / name).write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(name, len(jobs), "prompts,", sum(len(j["seeds"]) for j in jobs), "clips")


def main():
    sf = HERE / "subjects.json"
    if len(sys.argv) > 3 and sys.argv[1] == "new":
        arms = {"real": sys.argv[2], "magic": sys.argv[3]}
        dump("jobs_r5_new.json", [arm_job(f"{k}_r5{arms[v[1]]}", prompt(*v[3:4], v[2], *v[4:]), arms[v[1]], SC) for k, v in NEW.items()])
        subj = json.loads(sf.read_text())
        subj |= {k: {"group": v[0], "stage": "new", "arm": arms[v[1]]} for k, v in NEW.items()}
        sf.write_text(json.dumps(subj, indent=1) + "\n")
        return
    if len(sys.argv) > 1 and sys.argv[1] == "sat2":
        dump("jobs_r5_sat2.json", [arm_job(f"{s}_r5g2s", R3[f"{s}_a"], "g2s", SA) for s in SAT_SUBJ]
             + [arm_job(f"{s}_r5g25m", neutral(s, R3[f"{s}_a"]), "g25m", SA) for s in SAT_SUBJ])
        return
    sat = [arm_job(f"{s}_r5{a}", R3[f"{s}_a"], a, SA) for s in SAT_SUBJ for a in ("g3s", "g25n", "g25s")]
    sat.append(arm_job("dust_burst_r4g3n", R3["dust_burst_a"], "g3n", SA))
    dump("jobs_r5_sat.json", sat)
    dump("jobs_r5_ringleaves.json", [arm_job(k, prompt(v[1], False, *v[2:]), "g3n", SB) for k, v in RING_LEAVES.items()])
    subj = {s: {"group": g, "stage": "sat"} for s, g in SAT_SUBJ.items()}
    subj |= {k: {"group": v[0], "stage": "ringleaves"} for k, v in RING_LEAVES.items()}
    sf.write_text(json.dumps(subj, indent=1) + "\n")


main()
