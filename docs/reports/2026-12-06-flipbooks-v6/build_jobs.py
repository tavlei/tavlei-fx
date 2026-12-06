"""Build the v6 job files: six textures the realistic authors kept missing, two wordings each, seeds 801-803.

Settings follow round 5 (docs/reports/2026-12-video-gen-r5): neutral elements (smoke, water, dust, sparks) at guidance
2.5 + NEG + SAT with the monochrome sentence and no colour words ("g25m"; tint in the engine); fire keeps its own
blackbody colours at guidance 3 + NEG ("g3n"). Words that made white disc halos in earlier rounds ("flash", "glow",
"vapour") are left out, and every prompt asks for a small effect with wide black margins (the r5 square-plate failure).

Run: python build_jobs.py -> jobs_v6_k6.json (Kandinsky 6 Lite), jobs_v6_wan.json (Wan 2.2 A14B, fire only),
     jobs_v6_k6_fire2.json (pass 2: smaller fire bursts that end in soot)
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
NEG = ("camera motion, moving camera, zoom, pan, background, ground, floor, horizon, landscape, scenery, room, "
       "text, letters, watermark, logo, blur, out of focus, single blob, solid mass, smooth featureless shape, "
       "scene cut, worst quality, low quality, deformed")  # round 4/5, unchanged
SAT = "oversaturated, neon colours, vivid colour, saturated colour, strong colour cast, colour tint"
HALO = "glow, halo, bloom, lens flare, light haze, glowing aura, bright disc"
ARMS = {"g3n": (3.0, f"{NEG}, {HALO}"), "g25m": (2.5, f"{NEG}, {SAT}, {HALO}")}
MONO = "Monochrome black-and-white footage, neutral grey tones only, no colour."
SMALL = "Seen from far away, the whole effect stays inside the middle third of a large empty frame, with wide black margins on all four sides."
TAIL = "One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void."
LOOP = "The motion repeats steadily at constant size, the last second looks like the first."
REAL = "Photorealistic volumetric simulation, high-speed footage"
SEEDS = [801, 802, 803]

# id -> (arm, loop, style, element, events, detail); ids with a `_loop` token are cut as loops by atlas_batch.py
JOBS = {
    "fire_burst_r6a": ("g3n", False, REAL,
        "a burst of real fire from a fuel explosion, dense rolling flame with sharp edges",
        "First a small white-yellow fireball swells from the centre, then it rolls outward in turbulent curls and cools to dull orange, finally the flame dies and leaves grey-brown soot smoke that thins out and disappears completely into the black.",
        "Blackbody colours only: white-yellow, then orange, then dark red edges, then grey-brown soot. The black around the fire stays completely dark right up to its edge."),
    "fire_burst_r6b": ("g3n", False, REAL,
        "a short explosion of fire, a cluster of separate rolling flame curls",
        "The flames burst out from one point white-hot and yellow, within a second they turn deep orange and then dark red, then they turn into brown-grey sooty smoke which drifts up a little and fades completely into the black.",
        "Sharp turbulent flame edges, no light spilling into the background, the dark gaps between the curls stay pure black."),
    "spark_spray_r6a": ("g25m", False, REAL,
        "a dense spray of hundreds of tiny bright metal sparks shooting from the left side towards the right, like sparks from an angle grinder",
        "The sparks stream out from one point on the left in a narrow cone, fly fast to the right as thin straight streaks, then arc slightly downward, and finally the spray stops and the last sparks fade completely into the black.",
        "Thin sharp streaks, each spark separate, dark gaps between them."),
    "spark_spray_r6b": ("g25m", False, REAL,
        "a burst of many small white-hot sparks thrown in one direction, a fan of thin bright streaks",
        "First a dense jet of sparks leaves one point and fans out to the right, the streaks stretch with speed and some bounce and split, finally they slow down, fall and disappear completely into the black.",
        "Pin-sharp thin streaks of light, separate sparks, dark gaps between them, no smoke."),
    "smoke_puff_r6a": ("g25m", False, REAL,
        "a single small puff of dark grey smoke made of separate rolling curls, each curl with a lighter rim",
        "First a small dense puff leaves the centre, then it unfolds slowly into soft turbulent curls with dark gaps between them, finally it thins evenly into faint wisps that slowly dissolve and fade completely into the black.",
        "Soft top light that picks out every curl, fine wispy edges, the smoke fades gradually, the last wisps dissolve smoothly."),
    "smoke_puff_r6b": ("g25m", False, REAL,
        "a small round cloud of thick dark smoke, like smoke from a gunshot, with billowing lumps",
        "The smoke billows out from one point, expands a little and slows down, then it grows thinner and more transparent second by second until nothing is left.",
        "Grainy dark grey smoke with soft lit edges, no hard outline, slow even fade."),
    "water_splash_r6a": ("g25m", False, REAL,
        "a splash of water thrown up from one point, a crown of separate droplets and thin streams, floating in empty space",
        "First a small splash jumps up from the centre, then it opens into a crown of droplets that fly outward and arc down, finally the droplets fall and disappear completely into the black.",
        "Glossy grey water with bright highlights, separate drops, dark gaps between them, no water surface."),
    "water_splash_r6b": ("g25m", False, REAL,
        "a burst of water droplets and thin sheets of water bursting outward from one point, like a stone dropped into water but floating in empty space",
        "The water bursts up and outward in thin sheets that break into droplets, the drops arc and fall, then they disappear completely into the black.",
        "Realistic glossy water, grey with white highlights, small separate drops, no water surface, nothing below."),
    "dust_kick_r6a": ("g25m", False, REAL,
        "a low wide cloud of dust and small grit kicked up sideways along a flat line, seen from the side",
        "The dust bursts out from one point and rolls sideways in both directions in a low flat band, small pebbles and grit fly out and fall, finally the dust settles, thins out and disappears completely into the black.",
        "Grainy dust with fine grit, low and wide, much wider than tall, soft top light, dark gaps."),
    "dust_kick_r6b": ("g25m", False, REAL,
        "dust and debris kicked up by a heavy footstep, a low flat ring of dust spreading outward, seen from a low side angle",
        "First a short puff of dust and small stones leaves the centre, then the dust spreads outward close to the bottom in a flat rolling wave, finally it thins and fades completely into the black.",
        "Grainy rolling dust, flying grit, low and wide, the top of the frame stays empty."),
    "flame_stream_loop_r6a": ("g3n", True, REAL,
        "a steady stream of fire shot from a flamethrower, a long horizontal jet of flame from the left side to the right",
        "The jet pours out steadily from the left, the flame rolls and swirls as it travels right and widens into turbulent curls that break up into dark smoke at its far end.",
        "Bright yellow-white near the nozzle, orange in the middle, dark red and sooty at the end, sharp turbulent edges, the black around it stays dark."),
    "flame_stream_loop_r6b": ("g3n", True, REAL,
        "a dragon's fire breath, a continuous cone of rolling flame blowing from left to right",
        "The fire streams out steadily from a point on the left and widens to the right, flame curls roll along the stream and tear off at its end, the stream keeps the same length and shape.",
        "Realistic blackbody fire, yellow-white core, orange body, dark red tips, no light spilling into the background."),
}


def prompt(style, loop, el, ev, det, mono):
    return f"{style}: {el}. {SMALL} {ev} {LOOP if loop else ''} {det} {MONO if mono else ''} {TAIL}".replace("  ", " ")


def job(jid, spec):
    arm, loop, *rest = spec
    g, neg = ARMS[arm]
    return {"id": jid, "seeds": SEEDS, "prompt": prompt(rest[0], loop, *rest[1:], arm == "g25m"), "guidance": g, "negative": neg}


def dump(name, jobs):
    (HERE / name).write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(name, len(jobs), "prompts,", sum(len(j["seeds"]) for j in jobs), "clips")


k6 = [job(k, v) for k, v in JOBS.items()]
dump("jobs_v6_k6.json", k6)
# Wan 2.2 (Lightning, guidance 1 = no negative): the two fire targets only, the slowest model (~6 min per clip).
dump("jobs_v6_wan.json", [{"id": j["id"].replace("_r6", "_w6"), "seeds": [801, 802], "prompt": j["prompt"]}
                          for j in k6 if j["id"] in ("fire_burst_r6a", "flame_stream_loop_r6a")])

# Pass 2 (after looking at pass 1: every fire burst filled the frame, became a square plate and ended dark red, not soot)
SMALLER = "Seen from very far away: the fireball is small, about one fifth of the frame height, and floats in the centre of a large empty black frame; it never grows near the edges."
FIRE2 = {
    "fire_burst_r6c": ("g3n", False, REAL,
        "a small fireball from a gas explosion in mid-air, a compact ball of rolling flame",
        "First a small white-yellow ball of fire swells quickly, then its surface cools to dull orange and dark red while it rolls upward, finally the fire goes out and the ball turns into a dark grey-brown cloud of soot smoke that rises slowly and fades completely into the black.",
        "Blackbody colours: white-yellow core, orange, dark red, then grey-brown soot; sharp turbulent edges, the black around it stays completely dark."),
    "fire_burst_r6d": ("g3n", False, REAL,
        "a small burst of fire and black smoke, like a small fuel can exploding far away",
        "The fire bursts out from one point bright yellow, within one second the flames turn deep orange, then the flames die and only a rising puff of dark brown-grey sooty smoke is left, which thins out and disappears completely into the black.",
        "Real fire and real soot, sharp edges, no light spilling into the background, wide empty black space around the burst."),
}


def job2(jid, spec):
    arm, loop, style, el, ev, det = spec
    g, neg = ARMS[arm]
    return {"id": jid, "seeds": SEEDS, "guidance": g, "negative": neg,
            "prompt": f"{style}: {el}. {SMALLER} {ev} {det} {TAIL}"}


dump("jobs_v6_k6_fire2.json", [job2(k, v) for k, v in FIRE2.items()])
