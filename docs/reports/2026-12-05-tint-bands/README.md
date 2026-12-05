# Neutral tint fallback keeps value bands (2026-12-05)

Fix for the critic finding in `docs/reports/2026-12-05-critic-reference/` (PR #150): the `neutral` fallback flattened
value bands (torch 4.3, orb 4.5, burn 4.7).

**Root cause.** `tintGradient` min-max normalised the luminance of *each gradient* onto the whole 5-stop ramp: a
one-colour band (torch core, inner) went to the top stop (white), a two-colour band (flame orange/red tips) went to
white + the darkest stop (black tips), and dark smoke was stretched to white too.

**Mapping now** (`spec/src/palettes.ts` `tintGradient`, C# `Tint.Apply`, vectors `spec/test-vectors/tint.json`): every
key keeps its linear luminance L and takes the colour of luminance L on the element ramp extended with black below and
white above (linear-light segments, so luminance is exact along each one). Hue and saturation come from the ramp at
that value; bands, hard stops, alpha, `t` and value order (core > glow > smoke) stay as authored.

**Sheets** (`<variant>.dark.png` / `.light.png`): top = before (origin/main), bottom = after (this branch). Rendered
with `npm run render:all -- --engine web --renderer webgl --checks` (headless). Authored variants are byte-identical
before/after; `pickup/coin` neutral is unchanged (its emitters pick element ramp stops by luma, left alone).

## Parity (web WebGL vs Unity batch render, `parity:batch`, thresholds unchanged)

Before (origin/main web + Unity):

| variant | result | min iou | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |
|---|---|---|---|---|---|---|---|
| beam/pillar/toon/neutral | PASS | 0.706 | 22.2 | 8.5 | 0.894 | 0.138 | 0 |
| environment_loop/torch/toon/neutral | PASS | 0.735 | 21.4 | 9.8 | 0.788 | 0.091 | 0 |
| projectile/orb/toon/neutral | FAIL | 0.370 | 12.8 | 7.2 | 0.619 | 0.065 | 2 |
| shield/dome/toon/neutral | PASS | 0.881 | 26.1 | 6.6 | 0.896 | 0.110 | 0 |
| slash/arc/realistic/neutral | FAIL | 0.000 | 20.4 | 38.9 | 0.000 | 1.000 | 8 |
| status/burn/toon/neutral | FAIL | 0.466 | 45.8 | 11.6 | 0.515 | 0.138 | 3 |

After (this branch):

| variant | result | min iou | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |
|---|---|---|---|---|---|---|---|
| beam/pillar/toon/neutral | FAIL | 0.854 | 11.1 | 18.0 | 0.905 | 0.067 | 1 |
| environment_loop/torch/toon/neutral | FAIL | 0.390 | 25.3 | 17.6 | 0.465 | 0.111 | 2 |
| projectile/orb/toon/neutral | FAIL | 0.155 | 14.1 | 12.3 | 0.517 | 0.090 | 3 |
| shield/dome/toon/neutral | FAIL | 0.615 | 11.5 | 24.5 | 0.686 | 0.068 | 1 |
| slash/arc/realistic/neutral | FAIL | 0.000 | 14.0 | 19.6 | 0.000 | 1.000 | 6 |
| status/burn/toon/neutral | FAIL | 0.429 | 20.7 | 9.4 | 0.549 | 0.214 | 1 |

Authored variants on this branch (code path unchanged), for comparison:

| variant | result | min iou | max colorDelta | max centroidPx | min gridIou | max histDistance | failures |
|---|---|---|---|---|---|---|---|
| beam/pillar/toon/holy | FAIL | 0.857 | 9.9 | 18.1 | 0.907 | 0.086 | 1 |
| environment_loop/torch/toon/fire | FAIL | 0.386 | 17.8 | 17.6 | 0.464 | 0.114 | 2 |
| projectile/orb/toon/fire | FAIL | 0.227 | 17.2 | 13.0 | 0.651 | 0.197 | 2 |
| projectile/orb/toon/ice | FAIL | 0.226 | 18.3 | 12.9 | 0.652 | 0.099 | 2 |
| shield/dome/toon/arcane | FAIL | 0.575 | 23.6 | 27.3 | 0.646 | 0.145 | 1 |
| slash/arc/realistic/physical | FAIL | 0.000 | 20.4 | 15.0 | 0.000 | 1.000 | 5 |
| status/burn/toon/fire | FAIL | 0.425 | 31.8 | 7.9 | 0.545 | 0.217 | 1 |

The after failures are shape metrics (iou, centroid) on the same frames where the authored variants fail
(torch/burn f11 smoke tail, orb f07-f08 impact, slash f03-f07, beam f00, shield f11). Before, neutral passed more
often because the blown-out white flame and smoke filled the mask. Colour delta stays in the authored range; the
shared logic is identical in TS and C# (`tint.json` vectors run in both).
