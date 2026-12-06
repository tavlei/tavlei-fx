# Fog haze option and v5 colour fixes (2026-12-06)

Second option for two owner choices, so both exist side by side. Sheets are web renders (webgl, side view, 12 frames;
dark rig background, then the light one), halved to JPG.

## 1. weather/haze (new), next to weather/fog (unchanged)

`weather/fog` toon stays the opaque 4-tone wall from PR #223 (`fog_wall_dark.jpg`, `fog_wall_light.jpg`).
`weather/haze` toon is the see-through option (`haze_dark.jpg`, `haze_light.jpg`): five layers of long hard-edged
`puff` sheets at low coverage (`a` 0.022-0.035, linear light), at three depths and several heights, drifting at
three speeds. Overlaps step the tone in flat toon bands; the scene stays visible through all of them. Heavier at the
floor, paler streaks up to the top of the view (full view, not only the middle). Prewarm places every sheet at the
age the loop would give it, and each slot relaunches once per 24 s period, so the loop repeats exactly.

Taxonomy: `taxonomy/role.yaml` marks weather variants as an open list; `haze` was added there (and as a neutral cell
in `tools/catalog/build_catalog.py`), and `catalog.yaml`/`catalog.json` were rebuilt. A param or element of fog was
not used: the repo has no effect params, and elements only change colour.

## 2. Flipbooks v5 fixes (PR #224)

- **heal/burst realistic**: was toxic green (`heal_burst_before_*.jpg`), now a warm gold heal
  (`heal_burst_after_*.jpg`). The atlas is untouched and keeps its white tint; the hue comes from the luma ramp
  (deep amber, gold, cream core) and the authored layers (gather glow, flash, ground ring, motes, dark-amber backing).
  The lights use a fixed desaturated gold instead of `element` (the cell is still `nature`, whose element light is
  green), so a recolour to another element keeps a gold light.
- **vortex/black_hole realistic**: the star on the end frame (`black_hole_before_dark.jpg`, last frame) was not in the
  atlas: it was the authored `close_flash` layer with the `star` texture. It is now a soft round glint that shrinks
  into the point (`black_hole_after_*.jpg`). The atlas and its frames are unchanged.

## Checks

`npm run factory -- check` per id (guess thresholds, not targets):
- heal/burst realistic nature: pass. Neutral recolour fails [silhouette] on the light background, as before.
- vortex/black_hole realistic: [silhouette] on light fails for void and neutral, as before (additive).
- weather/haze toon: [silhouette] on light fails (coverage 0% on light vs 50% on dark): a light, low-alpha haze
  barely shows on a near-white background. That is the point of the option, but the owner should judge it there.
  [budget] passes (overdraw 3.7 against a 6 guess; first drafts were 7.1 and 6.3).

## Weak spots

- The haze on the light background is very faint; a darker slate would show more there but dims the dark scene.
- Unity: only generated files changed (effect JSON copies, ids); no Unity render compared for haze.
