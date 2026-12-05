# Style guide: toon (cel)

Source tags: [S] = from research 03 / realtimevfx / Riot guide; [J] = judgment of this guide, a starting point to be checked on first renders. No number here is a target.

Look: flat colour bands, hard edges, few hues, cartoon timing. Reads like a cel animation drawn over the scene.

## Shape language
- Bold, simple silhouettes: lobed puffy smoke, crescents, fat rings, stars, teardrops [S traits]. One main shape per layer; no contradictory shapes stacked [S Riot].
- Overshoot size on the first 2-4 frames (scale pop), then settle [S: Genshin spear note, 2-3 frame exaggeration; J for toon].
- Silhouette must read when the effect is reduced to black on white. Glow is secondary and stays low opacity outside the hitbox [S].

## Palette
- 2-4 colours per effect, one dominant hue plus one accent. Ramps are hard-stop (2-4 bands), never smooth [S].
- Value: core near white-warm (not pure 100%), mid band saturated, outer band darker/less saturated. Pure 0%/100% only on the 1-3 frame flash [S Riot].
- Saturation 70-90% on primary layers, 30-50% on secondary and outros (J numbers). Outros are always lower value, saturation and opacity than the primary [S].
- Element palettes (fire, ice, poison, heal...) replace the ramp hues only; keep band count and value order. Analogous colours; a complementary accent only on a secondary layer [S].

## Alpha
- Gradient `a` is coverage in linear light (spec/src/semantics/render.ts `blendPixel`), the same in Unity (Linear
  colour space) and on the web. It does not read like an opacity slider in an sRGB paint program: a bright layer over a
  dark scene looks much stronger than its `a`, a dark layer over a light scene much weaker. Hard-stop bands do not change
  this; the band value is drawn exactly.
- Bright tint over a dark scene: for a look of k (the share of the way from the background to the colour, judged on
  screen) author `a` = sRGB-to-linear of k. k 0.1 -> `a` 0.01, 0.2 -> 0.033, 0.3 -> 0.073, 0.5 -> 0.21, 0.7 -> 0.45.
  So a faint warm disc is `a` 0.02-0.04, not 0.1-0.2 (`a` 0.1 white over #101014 shows as about 0.3 of the way).
- Dark layer (outline, smoke) over a light scene: the reverse, `a` = 1 - (1 - k)^2.4. k 0.3 -> 0.58, k 0.5 -> 0.81.
- Pick `a` on the render, on both rig backgrounds; measurements in docs/reports/2026-12-06-web-alpha.md.

## Textures
- Procedural first: noise + `step`/threshold, gradient ramp set to constant stops, radial masks, ring masks, star and crescent masks. Hard alpha edge (alpha clip or stepped dissolve) [S].
- Flipbooks only for smoke puffs and fire licks, 4x4 or 6x6, 6-12 frames, played at 12 fps "on twos" for snap [S: stepped animation; J for count].
- No soft photographic noise on edges; edge softness only on glow layers.
- Optional outline: dark band 1-2 px equivalent around the core and smoke; never around sparks [J].
- Build an outline as concentric bands, not as the same particle with a bigger size: a stretched band keeps its head at
  its particle and a procedural cone or dome starts at its base, so a bigger copy grows to one side only, and an unseen
  carrier fires one step short of `offset / life`. Use `spec/src/bands.ts` (`carry`, `capsule`), give every visible
  part its own shell, and check it with `spec/test/toon-outlines.test.ts` (docs/reports/2026-12-06-outline-offset).

## Layer recipes (anatomy ids)
| Role | Primary | Secondary |
|---|---|---|
| projectile | core (hard-ramp orb), trail (tapered ribbon, 3 bands) | glow (low alpha), sparks (4-8 stars) |
| slash | mesh_shape (crescent, scrolling mask, stepped dissolve), flash (1-2 frames) | trail, sparks on end, dust |
| impact | flash, ring (thin, fast), core (star burst) | sparks (short), smoke (3-5 puffs, alpha), linger |
| explosion | flash, core (lobed fireball, 2-3 bands), ring | smoke (lobed puffs, outline), debris (low-poly chunks), sparks, dust, decal (spiky) |
| aoe/nova | anticipation (ground telegraph), ring (expanding), core (disc) | dust, sparks, decal, environment_interaction |
| shield | fresnel_rim (2-band step), dissolve in/out | glow, small hit ripple (ring) |
| status overlay | fresnel_rim or shader tint (banded), small rising sparks | linger (wisps) |
| environment loop | core (flame/orb, 3 bands), glow | sparks (rare), smoke (sparse puffs); loop seam hidden by random start offsets |

## Timing and motion
- Shares (J, from the 1/3 rule [S]): anticipation 10-15%, impact 10-15%, hold/linger+dissipation 70-80%. Anticipation + impact <= ~1/3.
- Snappy: fast-in, slow-out; scale pop with squash and stretch; hit-stop 0.05-0.1 s on heavy hits [S ranges].
- Layers die at different times: flash first, ring next, smoke last [S].
- Frame stepping (12 fps) on flipbooks and dissolve; velocities stay smooth.

## Common mistakes
- Smooth gradients inside a core (reads as realistic, not toon).
- Too many hues; accent as strong as the dominant.
- Smoke as additive (turns into a white blob) [S]. Smoke is alpha and flat-banded.
- Glow bigger than the hitbox and brighter than the core.
- Everything fades together; no anticipation.
- Pure white everywhere, not just the flash.
