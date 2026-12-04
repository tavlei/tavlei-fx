# Spike: per-particle data into tavlei-fx materials on three.quarks 0.18 (S1 T3)

**Outcome: both paths work.** quarks carries per-particle data into a GLSL `ShaderMaterial` on the classic
`WebGLRenderer` and into TSL on `WebGPURenderer`. Decision 11's fallback is **not** needed; the WebGPU path stays in the
launch scope. Checked on `WebGPURenderer`'s WebGL2 backend only (headless Chromium + SwiftShader has no WebGPU adapter);
the WebGPU backend itself is untested here.

## What quarks 0.18 gives

- `three.quarks` (WebGL) and `three.quarks/webgpu` (TSL) share the CPU simulation and the batch fill
  (`BaseSpriteBatch.update`). Per-instance attributes: `offset`, `rotation`, `size`, `uvTile`, `color`, `velocity`
  (stretched only). **No age attribute** on either renderer.
- Each batch builds its own material from the system's *source* material: a `ShaderMaterial` with quarks' GLSL
  (`SpriteBatch.rebuildMaterial`), or a `ParticleSpriteNodeMaterial` (`WebGPUSpriteBatch.rebuildMaterial`).
- A batch **clones** the source material (`VFXBatch` constructor): `Material.copy` drops functions from `userData` and
  clones uniforms (textures included).
- Systems share a batch when their materials are *equal by properties* (`BaseBatchedRenderer.equals`: blend state,
  `type`, `map`, ...), not by identity. Two different custom materials with the same blend state would share one batch.

## Chosen hooks (`runtimes/web/src/material-hook.ts`)

- **Source materials:** `particleShaderMaterial(glsl, blend)` (GLSL) and `particleNodeMaterial(build, blend)` (TSL) each
  create an instance of a fresh subclass. The hook lives on the subclass prototype (survives the clone, stays live) and
  the subclass sets a unique `type`, so equal hook materials share a batch and different ones never do.
- **`hookBatches(batchedRenderer)`** (called by `playFx` after creation and after every `update`) rewrites the batch
  material in place, once per material:
  - GLSL: replaces quarks' fragment shader with a wrapper that fills `TfxParticleInputs` and calls the effect's
    `vec4 tfxFragment(TfxParticleInputs inp)`; adds varyings to quarks' vertex shader (next flipbook frame UV via quarks'
    `makeTileTransform(ceil(uvTile))`, `fract(uvTile)`, age, N·V for mesh particles). Effect uniforms are the same
    `Uniform` objects in every batch, so animating them works.
  - TSL: sets `colorNode = vec4(build(inputs))`, inputs built from quarks' own TSL helpers (`tileUV`,
    `softParticleFade`) and attributes.
- **Age:** after quarks fills a hooked batch, the hook writes `age / life` (0..1) into an extra per-instance attribute
  `tfxAge`, walking the batch's visible systems in quarks' fill order. Both renderers read it as a vertex attribute.
- **Depth fade:** quarks' soft-particle maths is kept, but exposed as `inputs.depthFade` instead of being multiplied into
  the colour; the material's `soft` node applies it.
- **Wrong pairing** (GLSL material drawn by `WebGPURenderer`, or the other way round) throws one line naming the right
  function; `rendererKind(renderer)` picks the path.
- Unhooked batches are untouched on `WebGLRenderer`: the stage 0 sheets render byte-identical (checked). WebGPU batches
  get the FXIR stretch formula (the GLSL path has it from `quarks-patch.ts`) and linear colour
  (`colorSpaceMode: 'linear'`, matching the patched GLSL shaders).

## Evidence (`runtimes/web/test/renderer.test.ts`, one particle, SwiftShader)

| check | WebGLRenderer + GLSL | WebGPURenderer (WebGL2) + TSL |
|---|---|---|
| colour (1,1,0) × texture (1,0,1), centre pixel | 255,0,0 | 255,0,0 |
| age as grey at 25 % / 75 % of life (steps 15 / 45) | 68 / 196 | 68 / 196 |
| hooks disabled (negative control) | tests fail | tests fail |

## Stage 0 orb on WebGPURenderer vs WebGLRenderer (parity tool, guess thresholds)

Deterministic on both (same bytes twice, differs for seed 2). Against the `WebGLRenderer` reference, colour delta is
2.5–19 per frame, but IoU fails on frames 7, 8 (and 10 for fire). The likely cause, **not verified**: the two paths
draw a different number of `Math.random` values outside the simulation (three's UUIDs for node materials), so particle
randomness diverges. Single-particle colour and age match exactly (table above). T9/T14 own the per-effect parity.

**Verified (S1 T9):** the cause was the random stream. Setup draws a different number of `Math.random` values on the
two renderers (reference: 88 for renderer and composer plus 196 for the instance; node materials draw their own uuids,
also while rendering). The harness now sets up and renders the WebGPU run off the seeded stream and continues the
seeded stream where the reference's setup leaves it (`seeded` in `tools/render/src/harness.ts`). The orb then renders
byte-identical frames on both renderers (fire and ice, all 12 frames); without the change frames 7–10 fail.

## Open points for later tasks

- Real WebGPU backend run (needs a GPU runner or a headed browser with WebGPU).
- Trails (`RenderMode.Trail`) are not hooked; FXIR v1 has no trail emitters.
- Mesh particles: N·V is computed in the GLSL vertex stage from quarks' instance matrix (non-uniform scale is
  approximated) and from `normalView` in TSL; not yet covered by a render test (meshes arrive in T8).
