"""Build jobs_r3_stage1.json (3 prompt variants x 19 subjects, 2 seeds) and, from a variant pick file, jobs_r3_stage2.json.

Variants (same subject, same facts, different wording):
  a  "particle sheet": long v2-style prompt, middle-third framing, stress on separate hard-edged particles and dark gaps
  b  "short": one substance sentence + one motion sentence + black (about 30-40 words), no framing text
  c  "element plate": VFX element plate wording, closer framing (middle half), slow motion, different motion verbs
Loops: a = "last second looks like the first", b = "seamless endless loop", c = "steady stream, the same shape throughout".
Resident mode runs at guidance 1, so a negative prompt has no effect; all steering is positive wording.

Run: python build_jobs.py            -> jobs_r3_stage1.json, subjects.json
     python build_jobs.py stage2 picks.json  -> jobs_r3_stage2.json (picks: {subject: variant})
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
S1, S2 = [701, 702], [703, 704, 705, 706]
REAL = "Photorealistic volumetric simulation, high-speed footage"
FAR3 = "Seen from far away, the whole effect stays inside the middle third of a large empty frame, with wide black margins on all four sides."
TAIL = "One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void."
LOOP_A = "The motion repeats steadily at constant size, the last second looks like the first."
LOOP_B = "A seamless endless loop."
LOOP_C = "A steady stream: the same shape and size throughout, no beginning and no end."
FADE_B = "It ends by thinning out into the black."
FADE_C = "Everything dies out to black before the end."

# subject: (group, loop?, element-a, events/motion, detail, element-short, motion-short, element-c, motion-c)
SUBJ = {}


def add(name, group, loop, ea, ev, det, eb, evb, ec, evc, style=REAL):
    SUBJ[name] = dict(group=group, loop=loop, ea=ea, ev=ev, det=det, eb=eb, evb=evb, ec=ec, evc=evc, style=style)


# ---- smoke and steam
add("dark_smoke_puff", "smoke_steam", False,
    "a single puff of dark grey smoke built from many separate rolling curls, each curl with a lighter rim",
    "First a small dense puff leaves the centre, then it unfolds into slow turbulent curls with dark gaps between them, finally it thins into wisps and disappears completely into the black.",
    "Soft top light that picks out every curl, fine wispy edges, empty dark centre.",
    "A puff of dark grey smoke made of distinct curls.", "It rolls outward in slow curls.",
    "a compact cloud of dark grey smoke, thick curling tendrils with lit edges",
    "The cloud swells slowly from one point, tendrils curl and shear apart, the smoke thins away.")
add("dark_smoke_column_loop", "smoke_steam", True,
    "a thin column of dark grey smoke rising straight up from one point, curling into separate slow wisps",
    "The smoke rises steadily and the wisps peel off to both sides and fade into the black before the top edge.",
    "Soft top light, fine wispy edges, dark gaps between the wisps.",
    "A thin column of dark grey smoke rising from one point.", "Wisps curl and peel off as it rises.",
    "a narrow rising plume of dark grey smoke, ribbons of smoke twisting upward",
    "The plume rises at a constant speed, ribbons twist and fade out well inside the frame.")
add("steam_jet", "smoke_steam", False,
    "a jet of pale grey-white steam shooting upward from one point, made of distinct rounded curls and tiny droplets",
    "First a narrow jet shoots up, then it widens into separate rolling curls with dark gaps between them, finally the curls thin out and disappear completely into the black.",
    "Delicate translucent curls with a grey-blue tint, fine wispy edges, no bright core.",
    "A jet of grey-white steam shooting up and curling.", "The jet rises, then spreads into rolling curls.",
    "a rising hiss of vapour: thin grey-white jet opening into soft turbulent curls",
    "A slender jet rises from one point, billows outward into soft curls and fades away.")
add("steam_puff", "smoke_steam", False,
    "a single puff of pale grey steam made of several separate rounded curls, translucent, with a faint blue tint",
    "First a small puff leaves the centre, then it rises and unfolds in slow curls with dark gaps between them, finally it thins into wisps and disappears completely into the black.",
    "Delicate translucent curls, soft side light, fine wispy edges, empty dark centre.",
    "A puff of translucent grey steam in soft curls.", "It rises slowly and thins into wisps.",
    "a light puff of thin grey vapour, translucent folds and curls",
    "The puff lifts off from one point, folds and curls drift apart and dissolve.")
add("toon_smoke_puff", "smoke_steam", False,
    "a round puff of smoke drawn as a few bold white-grey cloud shapes with hard dark outlines and flat shading",
    "First a small cloud pops out, then it grows into overlapping rounded lumps, finally the lumps shrink and vanish completely into the black.",
    "Clean shapes, flat colour bands, nothing else in the frame.",
    "A cartoon smoke puff of three or four white cloud lumps with outlines.", "The lumps pop out and shrink away.",
    "a hand-drawn cartoon smoke cloud, white and light grey lumps with bold outlines",
    "The cloud pops out, puffs bigger in overlapping lumps, then each lump shrinks to nothing.",
    style="Japanese 2D animation effect, flat colour bands, hand-drawn")
# ---- dust, debris, sand
add("dust_burst", "dust_debris_sand", False,
    "a burst of pale brown dust made of fine grains and small grainy puffs, thrown outward from one point",
    "First a small dense puff leaves the centre, then it spreads outward into separate grainy clouds with dark gaps between them, finally the dust thins out and disappears completely into the black.",
    "Fine grain, soft top light, no bright core, empty dark centre.",
    "Pale brown dust bursting outward in grainy puffs.", "It spreads and thins out.",
    "an explosion of brown dust, grainy particles and small clouds flying outward",
    "A sharp puff erupts from one point, grains spray outward in all directions, the dust settles and fades.")
add("debris_burst", "dust_debris_sand", False,
    "about forty small dark grey rock chunks, each a separate angular fragment, thrown outward from one point",
    "First the chunks leave the centre in all directions, then they tumble outward with a little fine dust, finally they fall away and fade completely into the black.",
    "Each chunk clearly shaped with sharp edges, lit from above, large dark gaps between the chunks.",
    "Dark grey rock chunks flying apart from one point.", "They tumble outward and fall away.",
    "flying stone fragments: angular grey rocks of different sizes spinning outward with fine grit",
    "The fragments burst out from the centre and tumble, slow and sharp, then drop out of sight.")
add("rock_debris_ring", "dust_debris_sand", False,
    "a flat ring of stone chunks and gravel kicked up around one point, seen from slightly above, each stone a separate angular piece",
    "First a small ring of chunks lifts, then it expands outward and upward, finally the chunks fall and disappear completely into the black.",
    "Separate angular stones, grey and brown, dark gaps between them, empty dark centre.",
    "A ring of grey stones and gravel lifting outward from a centre.", "The ring expands and the stones fall.",
    "gravel and rock chunks thrown up in an expanding ring around an empty centre",
    "A ring of stones lifts around a hollow centre, widens and drops away.")
add("sand_burst", "dust_debris_sand", False,
    "a spray of golden sand made of tiny sharp separate grains, thrown outward in a wide fan from one point",
    "First a small spurt leaves the centre, then the grains spread into a wide glittering fan, finally the grains fall, thin out and disappear completely into the black.",
    "Tiny sharp golden grains catching the light, dark gaps between the sprays.",
    "Golden sand grains spraying out in a fan.", "The fan widens and the grains fall.",
    "a fan of fine golden grains flung outward, glittering individual specks",
    "A spurt of sand shoots from one point, spreads into a glittering fan, and drains away.")
# ---- fire loops
add("fire_torch_loop", "fire_loops", True,
    "a single free-floating flame like a torch flame: yellow-white at the base, orange tongues above, dark red tips, no fuel, only fire",
    "The flame flickers and sways at constant height, thin tongues detach and vanish.",
    "Fine glowing embers, sharp turbulent edges.",
    "A single bright flame, yellow-white base, orange tongues, red tips, burning alone.", "The tongues flicker steadily.",
    "one tall tongue of fire, yellow core and orange tips, drifting sparks",
    "The flame dances in place at constant height, edges licking and curling.")
add("candle_flame_loop", "fire_loops", True,
    "a single small teardrop-shaped candle flame: bright yellow-white core, orange outer edge, blue base, floating alone",
    "The flame flickers gently and sways a little at constant size.",
    "Soft warm glow, a thin wisp of smoke at the very tip.",
    "A small teardrop candle flame, yellow-white with a blue base.", "It flickers softly.",
    "a small steady teardrop flame glowing yellow, orange and blue at the root",
    "The flame trembles gently in place, glow pulsing slightly, same size throughout.")
add("campfire_loop", "fire_loops", True,
    "a broad low cluster of orange and yellow flame tongues with glowing embers rising, only fire floating free",
    "The flames lick upward and flicker, embers rise and fade, at constant height.",
    "Turbulent sharp tongues, bright separate embers.",
    "A low bed of orange flames with rising embers.", "The tongues lick upward and flicker.",
    "a wide patch of roaring orange fire, many flame tongues and rising orange embers",
    "The fire roars in place, tongues rising and collapsing, embers climbing away.")
add("toon_fire_loop", "fire_loops", True,
    "a single bold flame with three flat colour bands, pale yellow core, orange middle, dark red outer edge, drawn with hard outlines",
    "The flame pulses and sways, a few small round flat sparks rise.",
    "Clean shapes, no gradients inside the bands.",
    "A cartoon flame in three flat colour bands with outlines.", "It pulses and sways, tiny sparks rise.",
    "a hand-drawn cartoon fire: bold flat yellow, orange and red flame shape with round sparks",
    "The flame bobs and flickers in place, sparks float up and pop.",
    style="Japanese 2D animation effect, flat colour bands, hand-drawn")
# ---- leaves, snow
add("snow_puff", "leaves_snow", False,
    "a puff of fine white powder snow made of tiny separate glittering flakes with soft airy curls",
    "First a small puff leaves the centre, then it billows into soft curls of glittering snow, finally the flakes drift apart and disappear completely into the black.",
    "Tiny distinct flakes with dark gaps, soft cool light, no bright core.",
    "Powder snow puffing outward in tiny flakes.", "It billows and the flakes drift apart.",
    "a cloud of powder snow kicked up, thousands of tiny sparkling flakes",
    "A puff of snow bursts from one point, swirls softly and the flakes drift away.")
add("leaves_gust", "leaves_snow", False,
    "about thirty green and golden autumn leaves whirled up by wind from one point, each leaf a clearly shaped separate leaf",
    "First the leaves lift from the centre, then they swirl outward in a loose spiral, finally they drift away and disappear completely into the black.",
    "Each leaf shows its shape and veins, soft warm light, large dark gaps between the leaves.",
    "Green and golden autumn leaves swirling up in a spiral.", "They lift, spiral outward and drift away.",
    "a flurry of maple and oak leaves spiralling upward and outward, green, gold and orange",
    "The leaves rise from one spot and spin outward in a slow spiral, then float out of view.")
# ---- electric
add("electric_arc_loop", "electric", True,
    "a thin jagged blue-white arc of electricity between two points in the middle of the frame, with small branching tendrils and tiny sparks",
    "The arc crackles continuously and the tendrils jump and re-branch.",
    "Thin sharp lines, fine sparks.",
    "A jagged blue-white electric arc with branches and tiny sparks.", "It crackles and re-branches.",
    "a crackling blue-white lightning arc, forking branches and sparks",
    "The arc snaps between two fixed points, the forks jump to new shapes each moment.")
add("toon_electric_loop", "electric", True,
    "a zigzag lightning arc in flat yellow and white colour bands with hard outlines, small round spark dots",
    "The zigzag jumps between a few fixed shapes in a steady loop.",
    "Clean shapes, no gradients.",
    "A cartoon yellow-white zigzag lightning bolt with round sparks.", "It flickers between a few shapes.",
    "a hand-drawn cartoon lightning zigzag, bold yellow with white core and dot sparks",
    "The bolt flicks between a few poses, sparks pop around it.",
    style="Japanese 2D animation effect, flat colour bands, hand-drawn")
# ---- new families
add("shockwave_ring", "new", False,
    "a thin flat ring of pale brown dust and fine grit racing outward along the ground, seen from directly above, empty circle inside",
    "First a tiny bright point appears at the centre, then a ring of dust expands outward from it with a ragged outer edge, finally the ring thins out and disappears completely into the black.",
    "Fine grainy ring with dark gaps, soft light, nothing inside the ring.",
    "Seen from above, a ring of brown dust expanding outward from a point.", "The ring widens and thins out.",
    "a ground shockwave: a circular wave of dust rolling outward, hollow in the middle, top-down view",
    "A ring of dust spreads from a point on the ground, widening, ragged and grainy, then fading.")
add("magic_rune_loop", "new", True,
    "a flat circular magic rune seal made of thin glowing cyan lines: concentric rings, geometric symbols and small tick marks, seen from directly above",
    "The glowing lines pulse softly and the outer ring turns slowly, sparks of light drift off the lines.",
    "Thin sharp glowing lines, soft glow, distinct small sparks.",
    "A glowing cyan magic circle with rings and symbols, seen from above.", "The rings turn slowly and pulse.",
    "a glowing magic sigil: circular seal of cyan light lines and runes, top-down",
    "The seal glows and its rings rotate slowly in opposite directions, sparks drift upward.",
    style="Photorealistic glowing magical energy effect")


def build(name, v, s):
    lp = s["loop"]
    style = s["style"]
    if v == "a":
        end = LOOP_A if lp else ""
        return f"{style}: {s['ea']}. {FAR3} {s['ev']} {end} {s['det']} {TAIL}".replace("  ", " ")
    if v == "b":
        end = LOOP_B if lp else FADE_B
        sty = "Cartoon effect, flat colours" if "2D" in style else "Realistic"
        return f"{sty}: {s['eb']} {s['evb']} {end} Pure black background, static camera."
    end = LOOP_C if lp else FADE_C
    sty = "Hand-drawn cartoon VFX element plate" if "2D" in style else "Slow-motion VFX element plate"
    return (f"{sty} on a pure black background: {s['ec']}. Medium-wide shot, the effect fills the middle half of the frame with black "
            f"margins around it. {s['evc']} {end} Locked-off camera, nothing else in the frame.")


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "stage2":
        picks = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
        jobs = [{"id": f"{k}_{v}", "seeds": S2, "prompt": build(k, v, SUBJ[k])} for k, v in picks.items()]
        (HERE / "jobs_r3_stage2.json").write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(len(jobs), "stage2 prompts")
        return
    jobs = []
    for k, s in SUBJ.items():
        for v in "abc":
            jobs.append({"id": f"{k}_{v}", "seeds": S1, "prompt": build(k, v, s)})
    (HERE / "jobs_r3_stage1.json").write_text(json.dumps(jobs, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    (HERE / "subjects.json").write_text(json.dumps({k: {"group": s["group"], "loop": s["loop"]} for k, s in SUBJ.items()}, indent=1) + "\n", encoding="utf-8")
    print(len(jobs), "stage1 prompts,", len(jobs) * len(S1), "clips")


main()
