# Critic rubric

Input: contact sheet of 12 frames on dark #101014, plus a light-background check sheet; effect metadata (role, style, element, intensity tier); the style guide `docs/style/<style>.md`; auto-check results. The critic judges only what it sees; it never invents frames. Sources: Riot value/colour/shape/timing framework and rules [S research 03 s.4]; escalation rule from spec s.10. Anchors, thresholds and extra checks are [J] judgment unless stated.

Score each criterion 0-10 (integers). Anchors: 3 = clearly bad, 6 = acceptable but not good enough to ship alone, 9 = a human curator would pick it.

## Shared criteria

| # | Criterion | 3 | 6 | 9 |
|---|---|---|---|---|
| 1 | readability / silhouette | Cannot tell what it is in the frame at impact; or glow hides the shape | Role is clear at peak; silhouette muddy in some frames or on the light background | Clear silhouette at peak and in every phase, also on light bg and when desaturated; bright solid part is hitbox-sized, glow low |
| 2 | value and colour control | Pure 0/100% values across layers, or 3+ fighting hues; outros as bright as the primary | Value order mostly right; one layer too saturated or two hues compete | Highest value at the contact point, focus from contrast; palette matches the style guide and element; outros lower value, saturation and opacity [S Riot] |
| 3 | timing and weight | All layers start and die together; no anticipation or no dissipation; feels floaty | Phases present; one beat too long or short; weak sense of impact | Anticipation, impact, dissipation visible and proportioned (anticipation + impact <= ~1/3 [S]); layers die at different times; fast-in slow-out; hit has weight |
| 4 | layering / richness | One or two layers; flat | Primary plus some secondary; missing a layer that the role needs (smoke, sparks, light, decal) | Primary and secondary layers per the style recipe, staggered, no redundant layers; looks rich without clutter |
| 5 | style fidelity | Reads as another style | Mostly the style; one layer breaks it (e.g. smooth gradient in toon) | Unmistakably the style: shape, palette, textures, motion all per its guide |
| 6 | technical cleanliness | Hard clipping into floor or screen, visible popping, texture edges, loop jump | One minor artefact (a one-frame pop, slight sprite edge) | No hard clipping (soft particles), no popping at spawn/death, no sprite edges, loops seamless, flipbook ends on black |

## Per-style extra checks (each yes/no; list failures in `notes`, and lower the matching criterion)
- toon: <= 4 colour bands; hard edges; smoke is alpha and flat-banded; no smooth gradient cores; scale pop present.
- realistic: no visible gamey ring; smoke lit and soft-depth-faded; blackbody fire colours; smoke outlives fireball; heat haze subtle.
- anime: sharp-tipped swoosh; impact frame; rim glow; anticipation visible; accent not fighting dominant hue.
- sci_fi_holo: fresnel rim visible; one accent only; glitch is an event not constant; scanline/hex pattern readable; readable on the light-bg check (alpha fallback).
- all: intensity tier fits gameplay impact (idle/basic must not out-shine damage or ultimate) [S Riot]; desaturate-the-screen audit: primary still brightest [S].

## Pass rule (thresholds are guesses)
An effect passes when all hold:
1. no criterion below 6;
2. criterion 6 (technical) and criterion 1 (readability) at 7 or more;
3. mean of the six at 7.0 or more;
4. no per-style extra check failed that caps a criterion below these limits.
Else `verdict` is `revise`; `fixes` lists at most 3 changes, worst criterion first, each concrete (layer id, parameter, direction). The author fixes the worst and resubmits.

## Escalation (spec s.10)
- Same effect not passing after 3 critic rounds: factory stops that cell, no 4th round.
- Fewer than half the effects of a batch pass (threshold is a guess): factory stops that style/batch.
- In both cases the orchestrator posts a question to the owner (Studio Inbox) with the frames and critic scores, asking: edit the rubric, edit the style guide, or accept. The critic does not decide this; it only reports `round` and the scores. Batch pass rate is computed by the orchestrator.

## Output: exactly this JSON, nothing else
```json
{
  "effect_id": "string",
  "style": "toon|realistic|anime|sci_fi_holo",
  "round": 1,
  "scores": {
    "readability": 0,
    "value_colour": 0,
    "timing_weight": 0,
    "layering_richness": 0,
    "style_fidelity": 0,
    "technical": 0
  },
  "mean": 0.0,
  "style_checks": [ { "check": "string", "ok": true } ],
  "light_bg_ok": true,
  "verdict": "pass|revise|escalate",
  "fixes": [ { "criterion": "string", "layer": "anatomy id or null", "change": "string" } ],
  "notes": "max 3 sentences, cite frame numbers (1-12)"
}
```
Rules: `scores` are integers 0-10; `mean` is their average to one decimal; `verdict` is `escalate` only when `round` is 3 and the pass rule still fails; `fixes` is empty on pass and has 1-3 items otherwise; every claim in `notes` cites a frame number.
