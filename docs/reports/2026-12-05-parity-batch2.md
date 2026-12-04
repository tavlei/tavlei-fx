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
