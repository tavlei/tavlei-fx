"""Build jobs_lite_r2.json (resident Lite) and jobs_ice_r2.json (normal mode) from the v2 prompt template.

Template (docs/reports/2026-12-06-video-speed-prompts.md 1.3): style first, framing second, events in order,
one positive closing background line. One substance per clip. Loops are written as loops.
Run: python build_jobs.py   (writes both json files beside this script)
"""
import json
from pathlib import Path

REAL = "Photorealistic volumetric simulation, high-speed footage"
TOON = "Japanese 2D animation effect, flat colour bands, hand-drawn"
FAR = ("Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, "
       "with wide black margins on all four sides.")
FAR_LOOP = "Seen from far away, it stays inside the middle quarter of a large empty frame, with wide black margins."
TAIL = "One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void."
TAIL_TOON = "One continuous locked-off shot, the camera does not move. The background is pure solid black, a flat featureless void."
LOOPEND = "The motion repeats steadily at constant size, the last second looks like the first."


def one(style, element, events, detail, toon=False):
    return f"{style}: {element}. {FAR} {events} {detail} {TAIL_TOON if toon else TAIL}"


def loop(style, element, motion, detail, toon=False):
    return f"{style}: {element}. {FAR_LOOP} {motion} {LOOPEND} {detail} {TAIL_TOON if toon else TAIL}"


J = {}
# ---- realistic one-shots
J["water_splash"] = one(REAL, "a single splash of clear water, translucent blue-white droplets and thin sheets of water",
    "First a small crown of water rises from one point, then it breaks outward into separate flying droplets, finally the droplets fall, thin out and disappear completely into the black.",
    "Sharp glittering droplets with dark gaps between them, soft white rim light.")
J["water_droplet_crown"] = one(REAL, "a milk-crown shaped ring of clear water leaping up from a single point, tiny droplets on its tips",
    "First a thin ring wall of water rises, then the rim breaks into separate round droplets, finally everything thins out and disappears completely into the black.",
    "Glass-like transparent water, bright white highlights, dark gaps between the droplets.")
J["sparks_shower"] = one(REAL, "a shower of small glowing orange-yellow sparks with thin curved trails",
    "First a compact group of sparks leaves the centre, then they fan out in a wide arc and fall, finally the sparks cool to dull red and disappear completely into the black.",
    "Tiny sharp sparks, each a bright point with a short trail, dark gaps between them.")
J["dust_burst"] = one(REAL, "a single burst of pale brown dust, rolling grainy clouds",
    "First a small dense puff leaves the centre, then it spreads into rolling grainy clouds with dark gaps between the curls, finally the dust thins out and disappears completely into the black.",
    "Fine grain, soft top light, no bright core.")
J["debris_burst"] = one(REAL, "a burst of small dark grey rock fragments and chips thrown outward from one point",
    "First the fragments leave the centre in all directions, then they tumble outward with a little dust, finally they fall away and fade completely into the black.",
    "Hard-edged separate chunks, lit from above, a few fine dust specks.")
J["rock_debris_ring"] = one(REAL, "a flat ring of stone chunks and gravel kicked up from the ground plane, seen from slightly above",
    "First a small ring of chunks lifts, then it expands outward and upward, finally the chunks fall and disappear completely into the black.",
    "Separate angular chunks with dark gaps, grey and brown, no ground surface visible.")
J["holy_light_burst"] = one("Photorealistic glowing light effect", "a burst of warm golden-white radiant light with soft rays and drifting golden motes",
    "First a small bright golden core forms, then soft rays unfold outward with floating motes, finally the rays and motes thin out and disappear completely into the black.",
    "Soft glow, distinct golden particles, gentle rays, no hard flashes.")
J["dark_smoke_puff"] = one(REAL, "a single puff of thick dark grey and black smoke made of many distinct rolling curls with lighter edges",
    "First a small dense puff leaves the centre, then it unfolds into slow turbulent curls, finally it thins into wisps and disappears completely into the black.",
    "Soft top light that picks out the curls, fine wispy edges, no bright core.")
J["hit_flash_spark"] = one("Photorealistic high-speed impact footage", "a compact starburst of white-yellow sparks and thin streaks from a hard hit, with a few glowing embers",
    "First a small bright point ignites, then thin streaks and sparks fan out radially, finally the streaks shorten, cool to orange and disappear completely into the black.",
    "Sharp thin streaks, separate bright particles, dark empty centre once the sparks leave it.")
J["hit_impact_ring"] = one("Photorealistic high-speed impact footage", "a thin circular shock ring of pale dust and light, flat and expanding",
    "First a tiny bright point appears, then a thin ring expands outward from it, finally the ring thins out and disappears completely into the black.",
    "Delicate fine ring, faint grey-white, a few tiny particles on it.")
J["snow_puff"] = one(REAL, "a single puff of fine white powder snow, soft airy clouds of tiny flakes",
    "First a small puff leaves the centre, then it billows into soft curls of glittering snow, finally the flakes drift apart and disappear completely into the black.",
    "Tiny distinct flakes with dark gaps, soft cool light, no bright core.")
J["leaves_gust"] = one(REAL, "a gust of about thirty green and golden autumn leaves whirled up by wind from one point",
    "First the leaves lift from the centre, then they swirl outward in a loose spiral, finally they drift away and disappear completely into the black.",
    "Separate leaves, each clearly shaped, soft warm light, dark gaps between them.")
J["sand_burst"] = one(REAL, "a burst of golden sand, fine grains thrown outward in a fan",
    "First a small spurt of sand leaves the centre, then the grains spread into a wide glittering fan, finally the grains fall, thin out and disappear completely into the black.",
    "Tiny sharp golden grains, soft sidelight, dark gaps between the sprays.")
J["steam_jet"] = one(REAL, "a jet of white steam shooting upward from one point and spreading into rolling clouds",
    "First a thin jet shoots up, then it widens into soft rolling clouds, finally the steam thins out and disappears completely into the black.",
    "Soft white curls with dark gaps, fine wispy edges, no bright core.")
J["steam_puff"] = one(REAL, "a single soft puff of white steam in rounded curls",
    "First a small puff leaves the centre, then it rises and unfolds in slow curls, finally it thins into wisps and disappears completely into the black.",
    "Delicate translucent curls, soft light, fine wispy edges.")
# ---- realistic loops
J["water_swirl_loop"] = loop(REAL, "a floating sphere of clear blue water swirling around itself with a few small droplets orbiting it",
    "The water turns steadily and the droplets circle it.", "Glass-like transparent water, bright white highlights.")
J["electric_arc_loop"] = loop("Photorealistic high-speed footage of an electric discharge", "a thin jagged blue-white arc of electricity between two points in the middle of the frame, with small branching tendrils and tiny sparks",
    "The arc crackles continuously and the tendrils jump and re-branch.", "Thin sharp lines, fine sparks.")
J["plasma_ball_loop"] = loop("Photorealistic glowing plasma effect", "a floating ball of violet and blue plasma with thin writhing filaments reaching outward from a bright core",
    "The filaments writhe and rotate steadily around the core.", "Soft glow, thin filaments, small bright sparks.")
J["poison_bubble_loop"] = loop("Photorealistic glossy liquid footage", "a cluster of green toxic bubbles rising and popping, glowing sickly green with bright rim highlights",
    "New bubbles form at the bottom, rise and pop, and are replaced steadily.", "Translucent glossy bubbles with dark gaps, tiny green droplets.")
J["acid_bubble_loop"] = loop("Photorealistic glossy liquid footage", "a cluster of bright yellow-green acid bubbles with thin rising vapour wisps, glowing",
    "Bubbles form, swell and pop steadily while wisps curl upward.", "Glossy translucent bubbles, thin faint vapour, dark gaps.")
J["lava_bubble_loop"] = loop("Photorealistic molten footage", "a floating blob of glowing orange lava with bubbles swelling on its surface and bursting, dark crust fragments, a few embers rising",
    "Bubbles swell and burst steadily while embers drift upward.", "Bright orange glow, dark red edges, sharp embers.")
J["holy_light_rays_loop"] = loop("Photorealistic glowing light effect", "a soft golden-white halo of slowly turning rays with small drifting golden motes",
    "The rays turn slowly and the motes float steadily.", "Soft glow, distinct golden particles, no hard flashes.")
J["portal_swirl_loop"] = loop("Photorealistic magical energy effect", "a flat circular portal of swirling cyan and white light, a bright spiral with a dark empty centre and a few small sparks",
    "The spiral turns steadily around the centre.", "Soft glow, thin bright spiral arms.")
J["portal_swirl_violet_loop"] = loop("Photorealistic magical energy effect", "a flat circular vortex of swirling violet and magenta light, spiral arms around a bright small core, sparkling particles",
    "The spiral arms turn steadily around the core.", "Soft glow, distinct particles.")
J["fire_torch_loop"] = loop("Photorealistic high-speed footage", "a single free-floating flame like a torch flame: yellow-white at the base, orange tongues above, dark red tips, no fuel, only fire",
    "The flame flickers and sways at constant height, thin tongues detach and vanish.", "Fine glowing embers, sharp turbulent edges.")
J["candle_flame_loop"] = loop("Photorealistic macro footage", "a single small candle flame, teardrop shaped, bright yellow-white core, orange edge, a blue base, floating alone",
    "The flame flickers gently and sways a little.", "Soft warm glow, thin wisp of smoke at the very tip.")
J["campfire_loop"] = loop("Photorealistic high-speed footage", "a broad low spreading cluster of flames, orange and yellow tongues with glowing embers rising, only fire floating free",
    "The flames lick upward and flicker, embers rise and fade.", "Turbulent sharp tongues, bright embers.")
J["dark_smoke_column_loop"] = loop(REAL, "a thin column of dark grey smoke rising straight up from one point and curling into slow wisps",
    "The smoke rises steadily and its top fades into the black before the edge.", "Soft top light, fine wispy edges.")
# ---- toon
J["toon_fire_loop"] = loop(TOON, "a single bold flame with three flat colour bands, pale yellow core, orange middle, dark red outer edge, drawn with hard outlines",
    "The flame pulses and sways, a few small round flat sparks rise.", "Clean shapes, no gradients inside the bands.", toon=True)
J["toon_smoke_puff"] = one(TOON, "a single round puff of smoke drawn as a few bold white-grey cloud shapes with hard outlines and flat shading",
    "First a small cloud pops out, then it grows into overlapping rounded lumps, finally the lumps shrink and vanish completely into the black.",
    "Clean shapes, flat colour bands.", toon=True)
J["toon_magic_loop"] = loop(TOON, "a floating magic orb of flat cyan and white colour bands with a ring of small star-shaped sparkles circling it",
    "The sparkles circle steadily and the orb pulses a little.", "Hard outlines, clean shapes.", toon=True)
J["toon_water_splash"] = one(TOON, "a splash of water drawn as a bold blue crown shape with round white droplets, hard outlines and flat colour bands",
    "First a crown shape pops up, then round droplets fly outward, finally the shapes shrink and vanish completely into the black.",
    "Clean shapes, flat colour bands, simple highlights.", toon=True)
J["toon_sparks_burst"] = one(TOON, "a burst of yellow and orange star-shaped sparks and short speed lines, flat colour",
    "First a small round pop appears, then the star sparks and lines fly outward, finally they shrink and vanish completely into the black.",
    "Clean shapes, hard outlines.", toon=True)
J["toon_electric_loop"] = loop(TOON, "a zigzag lightning arc in flat yellow and white colour bands with hard outlines, small round spark dots",
    "The zigzag jumps between a few fixed shapes in a steady loop.", "Clean shapes, no gradients.", toon=True)
J["toon_portal_loop"] = loop(TOON, "a flat circular portal of purple and pink swirl bands with a dark centre and small star sparkles",
    "The swirl bands turn steadily around the centre.", "Hard outlines, clean shapes.", toon=True)

ICE = {}
ICE["ice_shatter"] = one(REAL, "a block of clear ice shattering: transparent glass-like shards with sharp edges and dark gaps between them, pale blue with bright white edge highlights",
    "First a small clear crystal cluster appears and cracks, then it breaks outward into separate flying shards and fine glittering ice dust, finally the shards spin apart, fade and disappear completely into the black.",
    "The centre becomes dark and empty as the shards leave it.")
ICE["frost_bloom"] = one(REAL, "ice crystals growing: thin pale blue frost branches and hexagonal crystals spread outward from one point in a flat radial pattern, glittering",
    "First one point freezes, then branching crystals grow outward, finally the crystals sparkle and melt away completely into the black.",
    "Hard edges, separate crystals with dark gaps.")
ICE["ice_shard_burst"] = one(REAL, "a burst of long thin pale blue ice spikes and shards thrown outward from one point, transparent with bright white edges",
    "First a small cluster of crystals forms, then sharp spikes shoot outward, finally the spikes break into glittering dust and disappear completely into the black.",
    "Hard sharp edges, dark gaps between the spikes, empty dark centre.")

def dump(d, name, seeds):
    jobs = [{"id": k, "seeds": seeds[i % len(seeds)], "prompt": v} for i, (k, v) in enumerate(d.items())]
    Path(__file__).with_name(name).write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return len(jobs)

# distinct seed sets per prompt (4 each), no reuse of the earlier probe seeds
S = [[401 + 10 * i + j for j in range(4)] for i in range(len(J))]
print(dump(J, "jobs_lite_r2.json", S), "lite prompts")
print(dump(ICE, "jobs_ice_r2.json", [[501, 502, 503, 504]]), "ice prompts")
