# Neutral ramp options (2026-12-06, draft for the owner)

Problem: on `neutral` renders Jev scores value_colour 1–3 while other elements of the same effects score 7+; the Opus
critic calls neutral flat/grey, vanishing on the light background (#e8e8ec) and dull on the dark one (#101014). Authors
began inventing their own "steel-blue neutral" (status/stun, dash/dash, telegraph/circle), which splits the look.

## What I found
- The tint fallback (`spec/src/palettes.ts` `tintGradient`, #153) keeps each key's **luminance** and takes only hue and
  saturation from the ramp. For neutral the ramp has no hue, so tinting cannot add value contrast; a ramp change only
  changes hue at each value.
- Effects do not use the fallback for neutral: 11 toon effects on main **copy the five hex stops** of
  `taxonomy/element.yaml` into their `.fx.ts` and pick stops directly. A change in `element.yaml` alone updates only
  the generated palettes (tint fallback for effects without a `neutral` element). To make one ramp truly library-wide,
  a follow-up should replace the copied constants with an import of the taxonomy ramp (mechanical, not in this draft).
- The current ramp spaces values evenly; its two bright stops (luminance 0.72 and 0.96) sit next to the light
  background (0.80): contrast 1.1–1.2:1, so the core and rings vanish there.

## Options (stops dark to hot; all pass taxonomy/test_palettes.py)
| | stops | idea |
|---|---|---|
| current | `#26262b #6b6b73 #a8a8b0 #dcdce0 #fafafc` | even greys |
| A warm/cool | `#1c1a2e #4b4a6e #9a94b8 #ead8bc #fff6e6` | cool violet-slate shadows, warm cream light and core |
| B ink | `#0b0b0f #34343c #74747e #c8c8d0 #ffffff` | pure greys, near-black rim, darker mids, white core |
| C steel | `#0e1019 #283656 #5b7cb4 #c4d6ee #fffaf0` | what authors converged on, standardised: dark blue rim and mids, warm-white core |

## Sheets
One PNG per effect. Rows top to bottom: [author's own neutral, for stun/dash/telegraph only], current, A, B, C. Columns:
ramp swatch (hot at top), the dark sheet, the light sheet (4x3 frames each, scaled 1/3). The effects were built from
their branches (`pickup/coin`, `impact/critical` from main; `impact/blunt`, `dash/dash`, `telegraph/circle` from
fx/b004-toon; `status/stun` from fx/b002-toon) with only the neutral constant replaced; they are not committed here.
Web renderer, seed 1, element neutral.

## Jev value_colour (mean of all six criteria in brackets), one call each, default question set
| effect | author | current | A | B | C |
|---|---|---|---|---|---|
| pickup/coin | = current | 1 (6.0) | 7 (7.3) | 2 (6.2) | 7 (7.2) |
| impact/critical | = current | 5 (7.2) | 7 (7.5) | 5 (7.3) | 8 (7.8) |
| impact/blunt | = current | 3 (6.7) | 5 (7.0) | 3 (6.5) | 7 (7.2) |
| status/stun | 6 (6.7) | 2 (5.8) | 6 (6.7) | 2 (6.2) | 6 (6.7) |
| dash/dash | 7 (7.0) | 3 (6.5) | 7 (7.2) | 3 (6.2) | 7 (7.0) |
| telegraph/circle | 6 (6.8) | 2 (5.7) | 5 (6.7) | 2 (5.8) | 6 (6.8) |
| **average** | 6.3 | **2.7** | **6.2** | **2.8** | **6.8** |

Reading: Jev does not reward more value contrast on its own (B, pure greys with a black rim, scores like current). It
rewards a hue. Single samples; Jev is noisy by ±1.

## Recommendation
**C (steel).** Best Jev on every effect but one tie, reads on both backgrounds (dark blue mids give shapes on the light
background, warm-white core pops on dark), and it matches what three authors already invented, so adopting it ends the
per-effect ramps instead of adding another. A is a close second if the owner wants neutral warmer / less "ice-like"
(risk: C can be mistaken for ice/lightning next to those elements; A is more distinct from them). Both move neutral away
from the taxonomy description "white or user tint": that is the owner's call.

## How to pick
Each option is one commit on its own branch (`neutral-ramp-opt-a`, `-b`, `-c`): `taxonomy/element.yaml` neutral ramp
plus the regenerated palettes. After picking, a follow-up task points the 11 effects with copied stops (and the three
custom steel ramps) at the taxonomy ramp.
