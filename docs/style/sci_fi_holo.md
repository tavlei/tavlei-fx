# Style guide: sci_fi_holo (candidate style)

Status: unverified in research 03. Traits come from the taxonomy (`style.yaml`) and texture lists of marketplace packs (hex grid, hex shield, scanline) [S]; all recipes and numbers below are [J] judgment, starting points only.

Look: additive light, fresnel rims, hex grids and scanlines, flicker and glitch offsets, cyan/blue/magenta.

## Shape language
- Thin energy lines, hex shells, grids, rings, bracket corners, tick marks; geometry over organic forms [S traits].
- Shapes are built from lines: a hollow shell with bright rim beats a filled blob.
- Symmetry and repetition are fine here; avoid organic smoke shapes.

## Palette
- Base: cyan and electric blue; accent magenta or white-cyan for hits; one accent only [J].
- Mostly additive on a dark ground: value does the work. Core near white-cyan; shell rim mid-bright; body low opacity (0.1-0.3, [J]).
- Element/team colours replace cyan hue only (red enemy, green heal), keep the pattern and value order.
- Light-background check: additive vanishes on light; provide an alpha fallback with darker hue (flag in the check).

## Textures
- Procedural: hex grid mask, scanline mask (1D stripes scrolling), thin ring masks, noise for flicker; fresnel node for rim; dissolve-by-mask with bright edge.
- Glitch: UV offset in horizontal bands, chromatic split by sampling channels at offsets, driven by time with stepped (not smooth) change [J].
- Flipbooks rarely; maybe a spark burst or lightning arc.

## Layer recipes (anatomy ids)
| Role | Primary | Secondary |
|---|---|---|
| projectile | core (bright line/bolt), trail (thin segmented ribbon) | glow, sparks (square pixels/ticks), fresnel_rim |
| slash | mesh_shape (line arc with scanline scroll), flash | trail, glitch afterimage, sparks |
| impact | flash, ring (hex ring), core | sparks (ticks), linger (fading grid), distortion |
| explosion | flash, core (hex shell burst), ring | sparks, debris (shards), distortion, decal (grid circle) |
| aoe/nova | anticipation (ground grid/brackets), ring, core (hex disc) | rising lines, glow |
| shield | fresnel_rim, hex mask shell, hit ripple, dissolve in/out | scanline scroll, flicker |
| status overlay | fresnel_rim + scanline on target, intermittent glitch | motes, linger |
| environment loop | core (rotating rings/grid), glow | scrolling scanlines, sparks, flicker |

## Timing and motion
- Shares (J): anticipation 15%, impact 10%, loop/linger 75%. Appear with a fast scan-in or dissolve, exit with glitch-out.
- Flicker: brief random brightness dips (5-15%, J), stepped; glitch bursts rare (every 1-3 s for loops).
- Hit ripples travel across the shell, slow at the end.

## Common mistakes
- Everything additive at high opacity: bloom blows out, shape lost.
- Constant glitch; it must be an event.
- Mixed palette (rainbow); more than one accent.
- Shell without rim contrast: fresnel too weak so the shield is invisible.
- Looks fine on dark only; no light-background fallback.
- Smooth organic smoke in a holo effect.
