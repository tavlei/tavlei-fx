# Parity sweep 5 (after #153, #155, #157, #158)

Run on main 245785e: `render:list` -> `render:all --engine web --renderer webgl` -> `scripts/check unity-render` (one batchmode
launch, silent, windowless) -> `parity:batch`. 14 variants (all effects, styles and elements in `effects/`). Thresholds
unchanged (guesses; T22). No fixes in this sweep. Probes: copies of an effect with emitters removed, rendered on both engines
with the same tools (web probes: `render:all --effects <dir>`).

## Result: 2/14 pass (batch 4: 4/14)

| variant | batch 4 | now | min iou | max colorDelta | max centroidPx | failing frames |
|---|---|---|---|---|---|---|
| beam/pillar/toon/holy | FAIL (f00 centroid 18.1) | PASS | 0.861 | 10.1 | 14.6 | none |
| beam/pillar/toon/neutral | PASS | PASS | 0.861 | 11.1 | 14.6 | none |
| environment_loop/torch/toon/fire | FAIL | FAIL | 0.477 | 28.8 | 19.4 | f11 |
| environment_loop/torch/toon/neutral | FAIL (f11) | FAIL | 0.481 | 34.3 | 19.4 | f11 |
| pickup/coin/toon/neutral | PASS | FAIL | 0.000 | 22.3 | 6.7 | f02, f07, f08 |
| projectile/orb/toon/fire | FAIL | FAIL | 0.442 | 16.1 | 7.5 | f08 |
| projectile/orb/toon/ice | FAIL | FAIL | 0.438 | 8.7 | 7.4 | f08 |
| projectile/orb/toon/neutral | FAIL | FAIL | 0.270 | 11.0 | 9.7 | f08, f09 |
| shield/dome/toon/arcane | FAIL | FAIL | 0.575 | 23.6 | 27.3 | f11 |
| shield/dome/toon/neutral | PASS | FAIL | 0.615 | 11.5 | 24.5 | f11 |
| slash/arc/realistic/neutral | FAIL (f01-f03 + random) | FAIL | 0.000 | 10.9 | 13.2 | f04-f07 |
| slash/arc/realistic/physical | FAIL | FAIL | 0.000 | 10.6 | 13.1 | f04-f07 |
| status/burn/toon/fire | FAIL | FAIL | 0.408 | 28.2 | 11.9 | f11 |
| status/burn/toon/neutral | FAIL (f11) | FAIL | 0.412 | 21.1 | 12.5 | f10, f11 |

The batch 4 column is from the batch 2 report (sections Batch 3 and 4) and PR #155 (the full per-variant table of batch 4 is not
published; its pass set was 4/14, the batch 3 pass set being beam neutral, torch neutral, coin, shield neutral; torch neutral is
marked FAIL (f11) above because the web particle cap of #155 moved its random frame). Failing frames in total: 24 now, 27 after
batch 3. Worst colorDelta fell everywhere (max over all variants 34.3 against 45.8) and max centroid outside the random frames fell
under 15 px.

**Refraction (#158), confirmed:** slash neutral and physical pass f01-f03 now (centroid 13.2 and 13.1 px at worst, was 38.9 / 15.0;
colorDelta 10.9 / 10.6, was 20.4 / 20.4). The remaining slash failures are f04-f07 only.

**Why the pass count dropped although the metrics improved:** two variants that passed leave the pass list for reasons outside the
renderer (coin: the effect was rewritten in #157; shield neutral: random shards moved), and the web particle cap of #155 moved the
random frames of torch neutral. Both changes are in frames that flip around the guessed thresholds.

## Frames proven random-only (same emission counts, different random draws per engine)

Proved by probes, batch 3 and 4 reports (`spec/test-vectors`: emission.json, draw-order.json, over-life.json pin the
deterministic parts), and re-proved here for shield:

- shield arcane f11 and neutral f11 (centroid 27.3 / 24.5 px): probe without `break_shards`, `motes`, `hit_sparks` passes on both
  elements (min iou 0.957 / 0.850, centroid 4.2 / 4.4 px). Neutral f11 changed from 6.6 to 24.5 px since batch 4 because the
  tint-band fallback (#153) recoloured the neutral shards, so which random shards clear the mask differs; not a renderer bug.
- orb f08-f09 (spark directions, smoke lifetimes), torch f11 (smoke puffs), burn f10-f11 (flame licks), slash f04-f07 (sparks,
  chips, dust, collisions; f07 has one side under the coverage floor): on the T22 list from batches 2-4, not re-probed here.

## Real failures (deterministic)

1. **pickup/coin f07-f08** (Unity draws nothing, coverage 0.02% against 0.69% on the web; also f02 iou 0.476 caused by the random
   `sparkles`/`motes`/`stars`, with them removed f02 passes). Per emitter probe: `rim` and `face` (loop, lifetime 0.8, maxParticles 3,
   burst of 2 at 0 plus rate 2.5) are missing in Unity from f06 on (iou 0, web coverage 0.68% / 0.34%); `outline`, `flash`, `ring`
   match exactly (iou 1.0). Likely cause: the loop respawn at the 0.8 s lifetime end of the burst pair, with the cap of 3: Unity drops
   or delays the respawn that quarks makes at the same step (cap check against Core `Emission`, not verified).
2. **pickup/coin `pop` f01 colorDelta 85.8** (alone; `glint` f02 colorDelta 47.8, iou 0.69; both pass in the full effect where other
   layers dominate the mean colour). Likely cause: a flat-colour or blend difference on the first frames of a short non-loop
   emitter (`pop`, life 0.2, one particle at 0.07 s), which the full-effect frame hides. Not a failing variant by itself.
3. No other deterministic failure found: beam, slash f01-f03 and shield (without random emitters) pass.

## Remaining

The 12 failing variants are random-only except coin (item 1). If coin rim/face are fixed, the pass count would be 3/14 by the
guessed thresholds; the other 11 need the T22 calibration (a random-aware metric) rather than a renderer fix.
