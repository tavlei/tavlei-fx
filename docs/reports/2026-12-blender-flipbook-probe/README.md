# Blender flipbook probe (stage 1b.1), 2026-12-04

Question: can Blender + Mantaflow give us good, loopable VFX flipbook atlases headlessly, from one script?

Short answer: **the pipeline works end to end and is cheap (2.5–5 min per atlas on CPU), but the look at these
settings is not at the "truly beautiful" bar.** It is a usable base for smoke; fire and explosion need real work on
the simulation and shading (see "Next steps").

## What is here

| Kind | Atlas (8×8, 2048², premultiplied) | Contact sheet (frames 0, 8, …, 56) | Sidecar |
|---|---|---|---|
| smoke_puff | `smoke_puff_s1.png` | `smoke_puff_s1_contact.png` | `smoke_puff_s1.json` |
| fire_loop | `fire_loop_s1.png` | `fire_loop_s1_contact.png` | `fire_loop_s1.json` |
| explosion | `explosion_s1.png` | `explosion_s1_contact.png` | `explosion_s1.json` |

Each atlas has a `.png.provenance.json` (Blender 5.2.2 + Mantaflow, script and args, CC0, made by tavlei-fx; no AI).

Reproduce (headless, no window, no sound; CPU only, the 4090 is left alone):

```
blender -b --factory-startup -t 12 --python tools/textures/blender/flipbook.py -- \
    --kind fire_loop --frames 64 --cell 256 --out docs/reports/2026-12-blender-flipbook-probe --seed 1
```

Defaults used for all three: Mantaflow base resolution 96, wavelet noise upres ×2 (→ 192), Cycles CPU 64 samples +
OIDN, 12 threads, 30 fps.

## How it works

1. Fresh scene: 2 m gas domain (open top), ico-sphere emitter with a seeded cloud texture (the seed changes the
   emission pattern, emitter jitter and noise phase), Principled Volume (density; blackbody from the `temperature`
   attribute for fire/explosion), warm sun + cool sky fill, orthographic camera.
2. `fluid.bake_all` (cache type ALL, OpenVDB) through `temp_override` works in `-b` mode with no tricks.
3. Cycles renders **linear premultiplied EXR** frames; the script reads them with Blender's bundled OpenImageIO, applies
   an ACES-fitted tone curve to the premultiplied colour and writes an **sRGB PNG with premultiplied alpha**
   (blend `One, OneMinusSrcAlpha`). Reason: fire is emission with almost no density (fire_loop mean alpha 0.003);
   a straight-alpha PNG would have to store emission/alpha and clips, losing the glow.
4. **Loop (fire_loop):** simulate 40 warm-up frames, render 64 + 16; `out[i] = mix(f[64+i], f[i], (i+0.5)/16)` for
   the first 16 frames, in premultiplied linear space. Then `out[63] = f[63]` and `out[0] ≈ f[64]`, which are
   simulation neighbours.
5. **One-shots:** the last 12 frames are scaled to reach exactly 0 (premultiplied, so RGBA scales together).

## Times on this PC (Ryzen 9 7900X, 12 cores / 24 threads; Blender at `-t 12`; final settings)

| Kind | Sim frames | Bake | Render | Total |
|---|---|---|---|---|
| smoke_puff | 64 | 90 s | 65 s | ~2.6 min |
| explosion | 64 | 87 s | 72 s | ~2.7 min |
| fire_loop | 120 (40 warm-up + 80) | 220 s | 94 s | ~5.2 min |

At res 64 / no noise / cell 128 / 16 samples a full set took ~3.5 min (used for 4 tuning rounds). Tuning by eye is
the slow part, not compute.

## Loop and fade numbers

Mean absolute difference over the whole frame, premultiplied sRGB RGBA, 0–1 scale:

| Kind | seam (last→first) | mean step | max step | note |
|---|---|---|---|---|
| fire_loop | **0.0040** | 0.0043 | 0.0055 | seam is a normal step. Before crossfade the raw seam was 0.0031 |
| smoke_puff | 0.062 | 0.0063 | 0.010 | one-shot, not a loop |
| explosion | 0.041 | 0.0061 | 0.0098 | one-shot, not a loop |

Honest caveat on the metric: for a small steady flame on a mostly empty frame, whole-frame MAD cannot tell a seam
from an ordinary step (the raw, un-crossfaded seam scored *lower* than the crossfaded one). The crossfade still
matters for shapes; a useful check needs MAD inside the alpha/emission mask, or optical-flow error, relative to the
mean step. That belongs in the stage 2 "loop seam" check.

One-shot endings: the simulation alone does **not** end near-transparent. Mean alpha on the last frame before the
forced fade was 0.06 (puff, half its peak) and 0.12 (explosion, ~90 % of its peak). The 12-frame fade does the work.
A natural ending needs faster dissolve or a longer sim sampled sparser.

## Quality judgment (honest)

None of the three passes a "truly beautiful" bar today. They read as "simulation default", not hero VFX.

- **smoke_puff** — best of the three. Believable volume and rise. But the wavelet noise upres gives a furry,
  cotton-wool high-frequency texture instead of billows; starts as a hard sphere at frame 0; flat lighting, weak
  self-shadow; no colour variation.
- **fire_loop** — moving, flickering, seamless. But hazy and soft: no crisp flame tongues, no bright core vs dark-red
  tips contrast, the emitter shows as a glowing ball at the base, and it is a thin column using ~25 % of the cell
  width (wasted texture space).
- **explosion** — reads as "fireball turns into smoke". But the fireball is a pastel orange fuzzy ball (no white-hot
  core, no rolling billows, no dark soot pockets, no sparks/shock), the expansion is too even and spherical, and the
  smoke stays opaque until the forced fade.

What is missing, by area:
- **Resolution/detail:** 96 base + ×2 wavelet noise is too low and the noise looks synthetic. Need base 160–256 and/or
  a real upres sim, and render cell 512 then downsample.
- **Simulation:** emitters too uniform (sphere); explosions need a short, very hot fuel burst with a noisy emitter
  and strong vorticity, plus gravity-sinking cold smoke; fire needs a flat noisy emitter and higher flame detail.
- **Shading:** no shader-side ramp on flame/temperature (colour comes only from blackbody), no density-driven
  scattering colour, single sun. Need a proper fire colour ramp, darker soot, rim/back light, more volume bounces.
- **Game-side data:** no motion vectors (needed for smooth 64-frame playback at low fps), no normal/6-way lighting
  maps, so smoke cannot be relit in engine.
- **Framing:** fixed per-kind camera; should auto-fit the union alpha bounds over all frames.

## Next steps to reach good quality

1. Per-kind look pass at res 160+ and cell 512 (downsample to 256), with fire/temperature colour ramps and better
   lighting; judge on contact sheets with the owner, 2–3 variants each.
2. Replace the sphere emitters with noisy meshes / particle-driven emission; for explosions add a short fuel burst +
   cold sinking smoke.
3. Auto-framing from union alpha bounds; mask-based seam metric; motion-vector pass (Cycles vector pass) packed into a
   second atlas.
4. Optional 6-way lighting atlas for smoke (render 6 light directions) so Unity/three.js can relight it.
5. If Mantaflow detail stays the bottleneck, try OpenBillow (GPL tool, outputs ours) on the 4090 when the LLM is off.
6. Compare against the video-model path (1b.2) before deciding which generator enters the factory.
