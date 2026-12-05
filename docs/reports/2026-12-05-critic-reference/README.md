# Critic reference: Opus verdicts on stage 1 effects (2026-12-05)

Reference verdicts for measuring how well cheaper first-filter critics (OpenRouter, local VLM, T7) agree with Opus.

- **Inputs:** every variant the render set lists on `main` at 5af3cb5 (each authored style, each element override and
  the `neutral` tint fallback): 14 variants. Rendered with
  `npm run render:all -- --engine web --renderer webgl --checks` (headless Chromium, SwiftShader WebGL).
- **Judged** as the T8 brief says (`tools/factory/templates/critic-brief.md`): dark sheet, light sheet, and for loops
  the `seam/` pair; rubric `docs/style/critic-rubric.md`, style guide `docs/style/<style>.md`. No effect source read.
  Verdict by `criticPasses` with `tools/factory/rules.json` (thresholds are guesses).
- **Records:** `<role>_<variant>_<style>_<element>.opus.json`, T8 `Review` shape (`critic: "opus"`, round 1, `fxHash` of
  the `.fx.json`). `Review.key` has no element, so the element is in the file name and in `inputs.json`.
- **Sheets:** `sheets/<name>.dark.png` / `.light.png`, 256-colour palette copies of the renders at full size (all under
  300 KB), so other critics can be run on the same inputs.
- **`inputs.json`:** same shape as the critic probe inputs, plus `reference_verdict` per item. Paths are repo-relative.

Scores: R readability, V value/colour, T timing/weight, L layering, S style fidelity, X technical.

| Variant | Style | Element | R | V | T | L | S | X | Mean | Verdict | Reason |
|---|---|---|---|---|---|---|---|---|---|---|---|
| beam/pillar | toon | holy | 6 | 6 | 7 | 7 | 6 | 5 | 6.2 | revise | anticipation spawns far from the landing point; beam washes out on light bg |
| beam/pillar | toon | neutral | 5 | 4 | 7 | 6 | 5 | 5 | 5.3 | revise | grey bands read as a chrome pipe, not light |
| environment_loop/torch | toon | fire | 8 | 7 | 6 | 6 | 7 | 7 | 6.8 | revise | clean banded flame; egg pop at start, little variation, pixel embers |
| environment_loop/torch | toon | neutral | 5 | 3 | 6 | 4 | 3 | 5 | 4.3 | revise | flame is one flat white blob; smoke turns white |
| pickup/coin | toon | neutral | 3 | 4 | 6 | 4 | 6 | 6 | 4.8 | revise | after the pop it is a small dim grey disc; invisible on light bg |
| projectile/orb | toon | fire | 5 | 6 | 6 | 5 | 3 | 4 | 4.8 | revise | soft blurred core, glow and smoke (not toon); impact at the frame edge |
| projectile/orb | toon | ice | 5 | 6 | 6 | 5 | 3 | 4 | 4.8 | revise | same as fire with a cold palette |
| projectile/orb | toon | neutral | 5 | 4 | 6 | 5 | 3 | 4 | 4.5 | revise | white soft blob; smoke as bright as the core |
| shield/dome | toon | arcane | 7 | 6 | 7 | 7 | 6 | 6 | 6.5 | revise | good hold rim; stripe noise at spawn and hit; upper rim fades on light bg |
| shield/dome | toon | neutral | 6 | 4 | 7 | 6 | 5 | 5 | 5.5 | revise | white glow rim; purple leaks into hit and break layers |
| slash/arc | realistic | physical | 7 | 7 | 8 | 6 | 6 | 7 | 6.8 | revise | weighty timing; gamey 8-point star flash, thin dust |
| slash/arc | realistic | neutral | 7 | 6 | 8 | 6 | 6 | 7 | 6.7 | revise | as physical; grey sparks lose their read |
| status/burn | toon | fire | 7 | 7 | 7 | 6 | 6 | 7 | 6.7 | revise | good banded licks; blurry apply ring, no rim/tint on a target |
| status/burn | toon | neutral | 4 | 3 | 7 | 5 | 3 | 6 | 4.7 | revise | flat white body with black tips; white smoke |

**Split:** 0 pass, 14 revise. The authored elements are close (torch fire, slash physical 6.8; burn fire 6.7; shield
arcane 6.5), and the `neutral` tint fallback is the weakest class (4.3-5.5): it flattens value bands into white or grey.
Common faults: light-background readability (10 of 14 fail), soft non-toon glows in toon effects, single-pixel embers.
