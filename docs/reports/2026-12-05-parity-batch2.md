# Parity batch 2 (T21, card #131)

Run on main + this branch: `render:list` -> `render:all --renderer webgl` (reference) -> `scripts/check unity-render` (one
batchmode launch, silent) -> `parity:batch`. Thresholds unchanged (guesses; T22 calibrates).

| variant | result | min iou | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |
|---|---|---|---|---|---|---|---|
| beam/pillar/toon/holy | FAIL | 0.793 | 14.2 | 21.7 | 0.806 | 0.083 | 1 |
| beam/pillar/toon/neutral | FAIL | 0.800 | 14.2 | 17.9 | 0.812 | 0.058 | 1 |
| environment_loop/torch/toon/fire | FAIL | 0.385 | 20.1 | 17.6 | 0.458 | 0.118 | 2 |
| environment_loop/torch/toon/neutral | PASS | 0.731 | 25.3 | 11.5 | 0.775 | 0.122 | 0 |
| pickup/coin/toon/neutral | PASS | 0.574 | 29.5 | 14.1 | 0.752 | 0.108 | 0 |
| projectile/orb/toon/fire | FAIL | 0.164 | 15.9 | 21.0 | 0.264 | 0.239 | 4 |
| projectile/orb/toon/ice | FAIL | 0.161 | 19.5 | 20.9 | 0.259 | 0.273 | 4 |
| projectile/orb/toon/neutral | FAIL | 0.208 | 42.0 | 21.2 | 0.301 | 0.240 | 5 |
| shield/dome/toon/arcane | FAIL | 0.665 | 34.9 | 16.4 | 0.693 | 0.209 | 1 |
| shield/dome/toon/neutral | FAIL | 0.877 | 45.5 | 8.5 | 0.896 | 0.185 | 1 |
| slash/arc/realistic/neutral | FAIL | 0.000 | 18.2 | 67.7 | 0.000 | 1.000 | 9 |
| slash/arc/realistic/physical | FAIL | 0.000 | 22.2 | 77.7 | 0.000 | 1.000 | 9 |
| status/burn/toon/fire | FAIL | 0.429 | 31.5 | 8.2 | 0.641 | 0.206 | 1 |
| status/burn/toon/neutral | FAIL | 0.347 | 40.5 | 10.0 | 0.449 | 0.123 | 3 |

2/14 pass by the frame metrics (coin, torch neutral); main before this branch: 3/14 (burn fire passed at iou 0.518, now
0.429 on f11). The counts are not comparable one to one: the web reference changed (procedural textures, see 6) and emission
now follows quarks, which moves the random draws of every emitter, so the stochastic frames land differently. Deterministic
parts moved a lot: beam holy colorDelta 113.8 -> 14.2, beam neutral iou 0.47 -> 0.80, shield neutral colorDelta 74.8 -> 45.5,
slash colorDelta 59.7 -> 22.2 and the blade now lies on the web blade (f02-f03 iou 0.02-0.10 -> 0.46-0.49).

## Root causes fixed

1. **Rig blended in 8 bits (Unity harness).** RenderCli drew into an ARGB32 sRGB target, so every fragment was clamped to 1
   before blending. The web rig draws into a half-float target and encodes once (spec/src/semantics/render.ts: blend in
   linear light, clamp the result). Beam guide ray (intensity 2.5, gold) drew grey-white. Fix: ARGBHalf target, Blit to sRGB.
2. **render.intensity clamped (Unity adapter).** Particle colours are Color32; startColor = intensity clamped at 1. Now the
   material's `_TfxColorScale` (generated HLSL) multiplies the vertex rgb.
3. **Emission timing (Unity adapter).** quarks spawns at the start of a step: the first rate particle one step after the
   start (Unity: after 1/rate), bursts at the first step that starts at or after their time (Unity: up to a step earlier).
   Core `Emission` mirrors quarks, pinned by spec/test-vectors/emission.json (checked against quarks itself); FxHandle emits
   its counts with `ParticleSystem.Emit`. Shield loop rims were a quarter period out of phase (f10 rim gone in Unity).
4. **rotation3d Euler order (Unity adapter).** FXIR is three.js Euler XYZ; Unity applies Z, X, Y. Per-axis sign flips are
   only right with one axis set; slash/arc uses two (62, 32). Fixed rotations are now converted exactly
   (`Coords.EulerToUnity`); random ranges keep the per-axis mapping.
5. **Sprite rotation in degrees (Unity adapter).** `startRotation` got degrees as radians. Sign -1 (quarks turns sprites
   counter-clockwise; Unity clockwise) is a guess from the docs, not measured: no effect uses a fixed sprite rotation yet.
6. **Procedural textures upside down (web).** Rows are y down; the web uploaded row 0 at v = 0, unlike its own file textures
   and Unity. Beam ray noise and every asymmetric procedural texture differed.
7. **Particles under the ground (Unity adapter).** The web collision puts a particle below y = 0 on the ground; Unity's
   plane collision only catches crossings (death sub-emitter embers born under the ground fell through).

## Left, not fixed here

- **Over-lifetime values one step late on the web (quarks).** quarks runs behaviours (colour, size) with the age before it
  adds dt; Unity evaluates at the current age. Beam f02 (centroid 21.7 / 17.9): the pillar pop is 0.75 -> 1.3 within 3% of
  life, so one step is ~28% of width. Likely also shield f10 (rim_out dissolve and loop rim alpha). Needs a decision which
  side moves (patching quarks' update order vs lagging Unity); proposed card.
- **Refraction draws nothing in its first frame on the web.** slash `air` (refraction) is invisible on the web at f01 and
  visible in Unity (centroid 77.7); from f02 both agree. Likely the scene copy texture's first allocation. Proposed card.
- **Stochastic (for T22):** orb f07-f09 (spark directions, smoke lifetimes; gridIou 0.26-0.30, hist 0.24-0.27), torch fire f11
  (smoke puffs), burn f10-f11 (flame licks), slash f03-f08 (sparks, chips, dust, collisions; gridIou 0 on the frames where
  one side is under the coverage floor). Same counts by emission, different random draws per engine.

# Batch 3 (card follow-up of batch 2)

Run: `render:list` -> `render:all --engine web` (reference) -> `scripts/check unity-render` (one batchmode launch, silent)
-> `parity:batch`. "Before" = main (acb18fb) on both engines, the batch 2 table above (re-rendered here, same numbers).
"After" = this branch on both engines (the web reference changed too, fix 2). Thresholds unchanged (guesses; T22).

| variant | before | after | min iou | max colorDelta | max centroidPx | failures |
|---|---|---|---|---|---|---|
| beam/pillar/toon/holy | FAIL | FAIL | 0.793 -> 0.857 | 14.2 -> 9.9 | 21.7 -> 18.1 | 1 -> 1 |
| beam/pillar/toon/neutral | FAIL | PASS | 0.800 -> 0.706 | 14.2 -> 22.2 | 17.9 -> 8.5 | 1 -> 0 |
| environment_loop/torch/toon/fire | FAIL | FAIL | 0.385 -> 0.386 | 20.1 -> 17.8 | 17.6 -> 17.6 | 2 -> 2 |
| environment_loop/torch/toon/neutral | PASS | PASS | 0.731 -> 0.735 | 25.3 -> 21.4 | 11.5 -> 9.8 | 0 -> 0 |
| pickup/coin/toon/neutral | PASS | PASS | 0.574 -> 0.553 | 29.5 -> 27.8 | 14.1 -> 10.7 | 0 -> 0 |
| projectile/orb/toon/fire | FAIL | FAIL | 0.164 -> 0.227 | 15.9 -> 17.2 | 21.0 -> 13.0 | 4 -> 2 |
| projectile/orb/toon/ice | FAIL | FAIL | 0.161 -> 0.226 | 19.5 -> 18.3 | 20.9 -> 12.9 | 4 -> 2 |
| projectile/orb/toon/neutral | FAIL | FAIL | 0.208 -> 0.370 | 42.0 -> 12.8 | 21.2 -> 7.2 | 5 -> 2 |
| shield/dome/toon/arcane | FAIL | FAIL | 0.665 -> 0.575 | 34.9 -> 23.6 | 16.4 -> 27.3 | 1 -> 1 |
| shield/dome/toon/neutral | FAIL | PASS | 0.877 -> 0.881 | 45.5 -> 26.1 | 8.5 -> 6.6 | 1 -> 0 |
| slash/arc/realistic/neutral | FAIL | FAIL | 0.000 -> 0.000 | 18.2 -> 20.4 | 67.7 -> 38.9 | 9 -> 8 |
| slash/arc/realistic/physical | FAIL | FAIL | 0.000 -> 0.000 | 22.2 -> 20.4 | 77.7 -> 15.0 | 9 -> 5 |
| status/burn/toon/fire | FAIL | FAIL | 0.429 -> 0.425 | 31.5 -> 31.8 | 8.2 -> 7.9 | 1 -> 1 |
| status/burn/toon/neutral | FAIL | FAIL | 0.347 -> 0.466 | 40.5 -> 45.8 | 10.0 -> 11.6 | 3 -> 3 |

2/14 -> 4/14 pass. Frames that changed verdict (iou / colorDelta / centroidPx, before -> after):

- fixed: beam holy f02 (0.79 / 14.2 / 21.7 -> 0.93 / 7.2 / 11.4), beam neutral f02 (17.9 -> 8.5 px), shield neutral f10
  (colorDelta 45.5 -> 26.1), slash physical f01 (77.7 -> 14.1 px) and f02 (21.6 -> 15.0 px), slash neutral f01
  (67.7 -> 12.9 px), orb f09 on all three elements (iou 0.16-0.21 -> 0.54-0.60, centroid ~21 -> ~7 px).
- newly failing: beam holy f00 (centroid 8.2 -> 18.1 px): only the 16 charge motes differ (random sphere points); with
  their box masked the two frames have the same centroid (0.0 px apart).

## Root causes fixed

1. **Over-lifetime values one step late (Unity adapter, Core).** quarks runs its behaviours (colour, size over life)
   with the age before the step adds dt; Unity evaluated at the current age. Core `OverLife.Fraction` = (age - dt) /
   life, pinned by `spec/test-vectors/over-life.json` (checked against quarks in `runtimes/web/test/over-life.test.ts`
   and against Core in `OverLifeTests`). While a handle drives, Unity's colour / size modules are off and
   `Modules/LifeValues` writes the values per particle each step (the particle's own start size is kept in custom data).
   Fixes beam f02 (pillar pop) and shield f10.
2. **Every new system stepped twice in its first step (web).** quarks re-registers a system with its renderer on its
   first update (`updateSystem`: delete, add); the lane iterated its live Set, which visits the re-added system again
   (quarks' own `BatchedRenderer.update` does the same with its Map). So everything active at t = 0 was one step old
   at birth and got an extra rate particle, which contradicted `emission.json`. Before the fix, it cancelled fix 1 in
   frames of the first phase: coin f00 matched only because both errors summed to zero. The lane now steps a snapshot.
3. **Slash f01 "refraction draws nothing" was not a refraction bug.** `air` (refraction) and `smear` fade in from
   alpha 0 (gradient key t = 0). Born in the step before f01, the web shows them at life fraction 0 (fix 1), so they
   are transparent. Unity drew them at age dt. Check: with air's first alpha set to 0.9, strength 0.2 against 0 changes
   frame 1 (6870 px), so the scene copy refracts in its first frame. Pinned by
   `ParityTests.Fade_in_emitters_are_invisible_in_their_first_step`.
4. **Sprite rotation sign measured.** A streak sprite rendered with rotation 0 and 30 (render rig, frame 3): the head
   points at 180.0 deg and 210.0 deg on the web and in Unity alike, so a positive rotation turns it counter-clockwise on
   screen and the -1 is right. Pinned by `ParityTests.Sprite_rotation_turns_counter_clockwise_as_on_the_web` (with +1
   it measures -30.0).

## Left (for T22)

Random-only (same emission counts, different random draws per engine):
- beam holy f00 and neutral f01: charge motes (random sphere points; the deterministic part matches, see above).
- orb f07-f08 (iou 0.23-0.41): spark directions, smoke lifetimes.
- torch fire f11 (iou 0.39): smoke puffs.
- burn fire f11, burn neutral f10-f11 (iou 0.43-0.47): flame licks.
- slash f04-f08 (iou 0.14-0.42, or one side under the coverage floor): sparks, chips, dust, collisions.

Not verified as random (no per-emitter probe yet):
- slash neutral f02-f03 (centroid 24.8, 38.9 px), physical f03 (iou 0.49): sparks / flash sizes most likely.
- shield arcane f11 (centroid 16.4 -> 27.3 px): sparse frame (break shards and dissolve streaks). Neutral, with the
  same random draws, passes at 6.6 px, so the arcane colours put more of the fragments under the mask threshold.
- burn neutral f03 (colorDelta 40.5 -> 45.8).

# Batch 4 (the unverified list of batch 3)

Run: `render:list` -> `render:all --engine web` -> `scripts/check unity-render` (one batchmode launch, silent) ->
`parity:batch`. "Before" = main (5af3cb5; the batch 3 "after" renders, no runtime change since). Thresholds unchanged
(guesses; T22). Probes: copies of an effect with emitters removed, recoloured or de-randomised, rendered on both engines
(web: the same runner as `render:all`; Unity: the same batch list) and compared with the parity metrics.

4/14 -> 4/14 pass. Changed: burn neutral f03 (colorDelta 45.8 -> 2.1) and f10 (iou 0.468 -> 0.508) now pass; burn
neutral fails on f11 only (random, as before). The web now caps particles (fix 1), so torch fire (glow 6.5 > 6, flame 51
> 48, inner 36 > 32) and burn fire draw different random frames: torch fire f11 iou 0.386 -> 0.477, centroid 17.6 -> 19.4
px; burn fire f11 iou 0.425 -> 0.408. Both were already on the random list (smoke puffs, flame licks).

## Targets

1. **shield arcane f11 (centroid 16.4 -> 27.3 px): random only.** Probe without `break_shards` (16 shards, random sphere
   points, speeds, spins, lifetimes): f11 iou 0.955, colorDelta 0.5, centroid 0.5 px (f10 centroid 1.1). Why it got
   worse in batch 3: the web frame did not change; in Unity 166 of the 172 mask pixels that changed (before -> after)
   lie outside the shard-free remainder. Batch 3 fix 1 (size over life one step late) changed the dying shards' sizes,
   and with 0.3% coverage which random shards clear the mask moves the centroid.
2. **slash neutral f02-f03 (centroid 24.8, 38.9 px): deterministic, refraction.** Deterministic emitters only
   (`flash`, `sparks`, `chips`, `dust` removed): still f02 centroid 16.9 px, f03 coverage 0.47% vs 0.16%. Each
   deterministic emitter alone matches. Without `air` and `haze` (the refraction emitters): f02 0.7 px, f03 0.3 px, and
   the full slash without them passes f02-f04 (1.5 / 6.7 / 3.0 px). Cause: Unity's refraction reads URP's opaque
   texture (taken before transparents), so `air` (alpha 0.6-0.9 over the blade) overwrites the blade and smears behind it
   with the bent background. The web copies the frame after the other transparent batches (`drawLast`), so it bends the
   blade (spec: "bends the scene behind the particle"). Not fixed here: Unity needs a colour copy after transparents and
   a later draw of the refraction materials (a URP renderer feature users add, plus a shader pass tag). Proposed card.
3. **burn neutral f03 (colorDelta 45.8): deterministic, maxParticles.** Burn with its random draws removed (ranges at
   their middle, point shapes, no noise, no embers / flare_sparks): every frame matches (iou >= 0.95) except f03 (iou
   0.766, colorDelta 24.7). The difference is the `glow` halo: glow emits 3 at 0 and 7/s with life 0.5 s, but caps at
   `maxParticles` 6. At 0.45 s 6 are alive: Unity drops the spawn, quarks has no cap and adds a 7th, still alive at f03
   (0.7 s). Fixed on the web (fix 1).
4. **beam holy f00 (centroid 18.1 px): random only.** Probe without `charge_motes`: f00 iou 0.994, colorDelta 0.2,
   centroid 1.4 px; f01 2.4 px. Recorded for T22.

## Root causes fixed

1. **maxParticles ignored on the web.** quarks grows its buffers and never caps, so the reference drew more particles
   than the effect declares; Unity's ParticleSystem caps and drops the rest of an emit. `runtimes/web/src/modules/
   max-particles.ts` drops spawns past the cap (rate, bursts and sub emitters all spawn through quarks' `spawn`), before
   the step ages and kills, as Unity's `Emit` before `Simulate`. Test: `effect.test.ts` cap 4 (was 16 live).
2. **Particle draw order (Unity adapter, Core).** quarks keeps a system's particles in buffer order and removes a dead
   one by swapping in its last one; that order is the draw order. Unity's own kill order differs (first difference at
   step 8 of a burst + rate run). Core `DrawOrder` replays quarks, pinned by `spec/test-vectors/draw-order.json`
   (checked against quarks in `draw-order.test.ts`, against Core in `DrawOrderTests`); `Modules/ParticleDrawOrder`
   rewrites every alpha system with more than one particle in that order after each step (id in custom data 2).
   Small effect on the frames so far (burn f04-f10 pixels).
3. **SetParticles before SetCustomParticleData threw (Unity adapter).** With a particle at exactly zero lifetime left,
   `SetParticles` kills it and the custom data list written after it is one too long (`IndexOutOfRangeException`; found
   with fixed lifetimes in the burn probe). LifeValues and the draw order now write custom data first.

## Left (for T22 and cards)

- Random only (proved here): shield arcane f11 (shards), beam holy f00 (motes), plus the batch 3 list.
- Slash refraction in Unity (target 2): proposed card.
- Slash f01 contact light: the ground lit by `contact_light` covers 2.63% on the web, 1.93% in Unity (probe with one
  emitter, identical across emitters). It passes today (12.9 px); not looked at further.
