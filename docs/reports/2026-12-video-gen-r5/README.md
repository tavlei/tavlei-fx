# Video gen round 5: colour fix for guidance 3, ring and leaves wordings, eight new families (2026-12-05)

Kandinsky 6 Lite distill (MIT), local 4090 in WSL, resident mode, 576x320, 65 frames, Sage1, 10 steps; 180 new
clips, all Jev-judged (clip-v2). 105 usable (58%). Builds on round 4 (PR #214, merged into this branch).

**New measurement:** `sat_metric.py` gives the mean HSV saturation of the lit pixels of a clip (black background left
out; 0 = grey, 1 = pure hue). It confirms the round-4 observation in numbers: g3n lifts steam, snow and smoke from
about 0.1-0.2 to about 0.6. Columns below show `usable/clips (Jev mean) s<saturation>`.

## Stage A: fixing the g3n saturation (paired seeds 701-704)
Same prompt as round 3/4 (variant a), same seeds. Controls: g1 = round-3 clips, g3n = round-4 clips (dust_burst had no
g3n clip, so its g3n control was run now). NEG is the round-4 negative prompt; SAT adds
"oversaturated, neon colours, vivid colour, saturated colour, strong colour cast, colour tint".
- g3s = guidance 3, NEG + SAT; g25n = 2.5, NEG; g25s = 2.5, NEG + SAT; g2s = 2, NEG + SAT
- g25m = 2.5, NEG + SAT, and the prompt's colour words ("grey-blue tint", "faint blue tint", "cool") replaced by
  "Monochrome black-and-white footage, neutral grey tones only, no colour." (dust gets "Muted natural colours,
  desaturated, documentary footage.")

| group | g1 | g3n | g3s | g25n | g25s | g2s | g25m |
|---|---|---|---|---|---|---|---|
| steam (jet, puff) | 2/8 (6.6) s0.21 | 6/8 (7.0) s0.70 | 6/8 (7.1) s0.68 | 5/8 (7.1) s0.62 | 7/8 (7.1) s0.61 | 4/8 (6.9) s0.51 | 5/8 (7.1) **s0.31** |
| snow | 1/4 (6.1) s0.08 | 4/4 (7.1) s0.52 | 4/4 (7.2) s0.50 | 3/4 (7.1) s0.45 | 3/4 (7.1) s0.43 | 1/4 (6.8) s0.35 | 2/4 (7.0) **s0.27** |
| smoke (puff, column loop) | 3/8 (6.6) s0.08 | 3/8 (6.9) s0.61 | 3/8 (7.0) s0.59 | 4/8 (6.9) s0.52 | 2/8 (6.9) s0.51 | 0/8 (6.6) s0.40 | 4/8 (6.9) **s0.38** |
| dust | 2/4 (6.6) s0.58 | 4/4 (7.2) s0.78 | 4/4 (7.1) s0.77 | 3/4 (7.0) s0.75 | 3/4 (7.0) s0.74 | 0/4 (6.7) s0.70 | 2/4 (7.0) s0.71 |
| **all** | **8/24 (6.5) s0.20** | **17/24 (7.0) s0.65** | **17/24 (7.1) s0.64** | **15/24 (7.0) s0.58** | **15/24 (7.0) s0.57** | **5/24 (6.7) s0.48** | **13/24 (7.0) s0.39** |

Per-subject numbers in `tally.md`. Cells are 4-8 clips: a difference of one or two clips is noise.
- **The desaturating negative alone does almost nothing** (g3s vs g3n: s0.64 vs 0.65, same usable count).
- **Lower guidance lowers saturation only a little** and costs usable clips: 2.5 gives s0.57-0.58; 2 gives s0.48 but
  only 5/24 usable.
- **The colour words in the prompt are what CFG amplifies.** g25m halves the saturation of steam, snow and smoke
  (s0.27-0.38, against 0.61 at g25s) and keeps the round-4 shape: the element stays inside the frame with a black
  margin, white-grey instead of blue (`sat_g1_g3n_g25s_g25m.jpg`; rows: steam puff g1 / g3n / g25s / g25m, snow g1 /
  g3n / g25m, steam jet g25m). Usable 13/24, against 15/24 at g25s: within noise, but not better.
- Dust stays brown (s0.71) with the "muted" sentence; brown is its real colour, so this is fine.
- Recommendation (my reading, not tuned): neutral elements (steam, snow, smoke) at guidance 2.5 + NEG + SAT with the
  monochrome sentence and no colour words; tint in the engine. Untested: guidance 3 with the monochrome sentence.

## Stage B: ring and leaves wordings (guidance 3 + NEG, seeds 701-702)
| id | wording | usable |
|---|---|---|
| shockwave_ring_r5v1 | "thin bright ring expanding outward, hollow dark centre, gets thinner as it grows", energy | 2/2 (7.4) |
| shockwave_ring_r5v2 | single thin circular ripple of light, like a wave on dark water, from above | 2/2 (7.0) |
| shockwave_ring_r5v3 | toon: thin white circle outline, breaks into dashes | 1/2 (6.8) |
| shockwave_ring_r5v4 | flat thin ring on an invisible plane, seen at an angle (ellipse), sparks behind the edge | 2/2 (7.7) |
| leaves_gust_r5v1 | "separate flat leaf shapes tumbling, dark gaps", ~15 leaves | 0/2 (5.8) |
| leaves_gust_r5v2 | toon flat leaf shapes with outlines | 0/2 (6.7) |
| leaves_gust_r5v3 | eight golden maple leaves, rim light | 1/2 (6.8) |
| leaves_gust_r5v4 | spiral of green leaves in a whirlwind | 1/2 (6.8) |
| **ring** | | **7/8** (round 4 g3n: 3/6) |
| **leaves** | | **2/8** (round 4 g3n: 0/6) |

Observed (my eye, `ring_variants.jpg`, first row = round-4 g3n s703, which is a clay plate):
- **The ring is fixed in shape.** v1 is a glowing blue ring with a dark centre, v3 crisp white toon circles, v4 a clean
  thin ellipse ring. v2 turns into water ripples (several rings, a surface), less useful.
- The rings **barely expand**: they appear at near full size and fade. As a flipbook that is fine, because the emitter
  can scale it over its life; v4 (ellipse) also fits a ground-plane decal.
- Colour is blue for v1/v4 even though "white-blue" was asked; tint in the engine or add the monochrome sentence.
- **Leaves are still not solved** (`leaves_variants.jpg`). v3 s701 gives three separate maple leaves turning, the only
  clip worth a human look. The others are a dense carpet of leaves or one big leaf-shaped star, and most fill the
  frame. A procedural or Blender source is still the better path for leaves.

## Stage C: eight new families (seeds 701-705)
Settings per group: volumetric or uncertain families at g25s (the stage-A arm with the best usable count when this
run was queued); magic loops at g1, like portal and holy rays in round 4. Heal sparkles went to g25s because they were
weak at g1 in round 4.

| family | id | arm | usable |
|---|---|---|---|
| water splash | water_splash_burst | g25s | 5/5 (7.5) |
| blood / ichor burst | blood_burst | g25s | 3/5 (6.9) |
| poison gas puff | poison_gas_puff | g25s | 2/5 (6.8) |
| healing sparkle burst | heal_sparkle_burst | g25s | 5/5 (7.7) |
| dark void tendrils (loop) | void_tendrils_loop | g1 | 5/5 (7.5) |
| wind gust streaks (toon) | wind_gust_burst | g25s | 2/5 (6.9) |
| explosion fireball (burst) | fireball_explosion_burst | g25s | 1/5 (6.6) |
| magic projectile trail (loop) | magic_projectile_trail_loop | g1 | 4/5 (7.4) |
| **total** | | | **27/40 (68%)** |

Observed on seed 701 (`new_families_s701.jpg`, one row per family in the table's order):
- Heal sparkle burst, projectile trail and the toon wind streaks look like what was asked.
- Water splash is a nice crown splash but sits on a water surface at the frame bottom and grows past the frame.
- Blood reads as red sparks around a ring, not liquid; poison gas fills the whole frame (the margin rule failed).
- Void tendrils come out as a fuzzy purple ball with hair-like strands, not tendrils.
- The fireball is good, but it sits on a glowing floor, and 4 of 5 clips were not usable.
- A human should look at every Jev-usable clip of blood, void and fireball before use.

## Usable rate, all of round 5
| Part | clips | usable | rate |
|---|---|---|---|
| Stage A (g3s, g25n, g25s, dust g3n control) | 76 | 51 | 67% |
| Stage A2 (g2s, g25m) | 48 | 18 | 38% |
| Stage B (ring and leaves wordings) | 16 | 9 | 56% |
| Stage C (new families) | 40 | 27 | 68% |
| **Round 5** | **180** | **105** | **58%** |
Round 4: 162 clips, 82 usable (51%). Round 3: 190 clips, 45 usable (24%).

## Atlases
- All 105 usable clips are 8x8 atlases with `--key soft` and a `.provenance.json` (prompt, guidance, negative) in
  `C:/tavlei-gen/atlases/kandinsky6-lite/`, made by `atlas_batch.py --rm-frames` (settings unchanged).
- Loops checked: all 16 usable ids with a `_loop` token (smoke column loops, void tendrils, projectile trail) have
  `"loop": true` in their atlas JSON, and every burst has `false`.
- Raw frames were deleted (`C:/tavlei-gen/raw/k6_r5` keeps only `meta.json`); the mp4s stay in
  `C:/tavlei-gen/clips/kandinsky6-lite/`.

## Memory and runtime
- `ram_guard.py` (15 GB, 2 s) ran for the whole generation and never fired. Free RAM at the start was 89 GB. The GPU was
  free (Strata was not running).
- Every WSL job ran under `systemd-run --user --scope -p MemoryMax=40G`.
- GPU time was 16.9 s per clip on average over 180 clips, and VRAM peaked at 12.6 GiB. Encoding 19-20 prompts took
  about 10 min per batch.
- C: went down to 60 GB free once mid-run (other jobs on the PC; this round's raw frames peaked under 0.6 GB) and was
  back at 107 GB later.
- At the end the guard was stopped and `wsl --shutdown` was run.

## Files and how to run
- `build_jobs.py` writes `jobs_r5_sat.json`, `jobs_r5_ringleaves.json` and `subjects.json`.
  `build_jobs.py sat2` writes `jobs_r5_sat2.json`, and `build_jobs.py new g25s g1` writes `jobs_r5_new.json`.
  `jobs_r5_c.json` is sat2 + new joined into one run.
- `run_r5.sh <jobs>` is the WSL launcher, and `judge_r5.sh <abs path to jobs>` runs the Jev judge (key read from
  `OPENROUTER_KEY_FILE`).
- `tally.py` writes `tally.md` and caches the saturation in `sat_cache.json`. `sat_metric.py` is a uv script (numpy + ffmpeg).

Guidance values, the SAT and monochrome wordings and the 0.12 lit threshold are first tries, not tuned targets.

## Next (not done)
- Guidance 3 with the monochrome sentence (g3m) for steam, snow and smoke, on more seeds.
- The monochrome sentence for the fire loops, and g3n for them (still open from round 4).
- Poison gas and blood: rewrite the prompts (frame margin, liquid look) and try g25m-style colour control.
- Leaves: a procedural or Blender source.
