# Orb framing and coin idle: critic fixes (2026-12-05)

Fixes two faults from the Opus critic reference (`docs/reports/2026-12-05-critic-reference/`, PR #150). Light-background
question (the owner's call) and the `neutral` tint fallback (branch tint-bands) are out of scope.

Renders: `npm run render:all -- --engine web --renderer webgl --checks` (headless Chromium, WebGL). "Before" is
origin/main at d82d71d, rendered before any change. Sheets in `sheets/` are 256-colour copies.

## 1. projectile/orb: impact at the frame edge

**Root cause: the rig.** `spec/render-rig.json` put from/to at x = +-1.4, which projects to x = 92 / 420 px in the
512 px frame: only 92 px (about 0.8 world units) of room beside the target. Every from/to effect hit the right edge
(T5 bounds: orb (511, 199), slash/arc (510, 366)). The orb also overshot: its impact sparks (speed up to 5, gravity 6)
travelled about 2 units and fell out of the frame even with more room.

**Fix:** from/to at x = +-1 (373 px, 139 px of room); a test keeps from and to at least 128 px inside the frame in every
view (`tools/render/test/framing.test.ts`; 128 is a guess, a quarter frame), with the old +-1.4 as the negative control
and a render check that the projection matches the drawn pixel. Orb sparks shortened (speed 1.4-2.6, lifetime
0.22-0.38, gravity 4; toon impact sparks are short). Single-anchor (centred on the ground) and loop/compound (`point`)
placement are unchanged.

Effects whose frames change with the rig: projectile/orb, slash/arc, beam/pillar (all from/to). References updated:
the one byte reference the harness owns (`tools/render/test/nodes.test.ts`, sha256 of orb frame 6) is re-taken; the
old hash equals the frame rendered from d82d71d, the new one the frame with the new rig. Parity has no committed
references (both engines render from the same rig file at run time; Unity's RenderCli reads `spec/render-rig.json`). Still out of frame by their own design: beam/pillar (vertical beam past the top) and
slash/arc (the crescent sweeps past the top, a spark at the right edge in frame 4).

## 2. pickup/coin: weak idle, dim grey disc after the pop

New idle: a flat banded token (dark outline N0, light rim N3, mid face N2) so the silhouette reads on both backgrounds;
a big white four-point glint that pops on the face on a steady beat (every 0.8 s); small edge sparkles between beats;
larger motes (no single-pixel dots). Collect: white star flash, then the token scale-pops and shrinks away, a smaller
hard ring (1.2, was 1.7: less upscaling blur) and stars that step down to dark grey (readable on light). Neutral values
only (the effect authors its own neutral element; no tint code touched).

## Critic (Opus, T8 brief, judged on the sheets; R V T L S X, mean, verdict)

| Effect | Round | R | V | T | L | S | X | Mean | Verdict | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| orb fire | before | 5 | 6 | 6 | 5 | 3 | 4 | 4.8 | revise | reference record |
| orb fire | 1 | 6 | 6 | 6 | 5 | 3 | 6 | 5.3 | revise | impact and sparks stay in frame (8-10); soft non-toon core and smoke unchanged (out of scope) |
| coin | before | 3 | 4 | 6 | 4 | 6 | 6 | 4.8 | revise | reference record |
| coin | 1 | 7 | 7 | 6 | 7 | 7 | 6 | 6.7 | revise | collect flash hidden under the white pop disc (1); single-pixel motes |
| coin | 2 | 7 | 7 | 7 | 7 | 7 | 7 | 7.0 | revise | flash reads (1); collect ring and stars faint on light (2-3) |
| coin | 3 | 8 | 7 | 7 | 7 | 7 | 7 | 7.2 | pass | token, glint beat (3, 7-8) and collect read on both sheets; ring edge slightly soft (2) |

Light background: orb unchanged (white core still fades, as before; T5 silhouette now passes for fire and ice because
the impact is in frame); coin now readable in every frame (was nearly invisible after frame 2).

Budget (`npm run budget`, guesses): orb 61 particles, 2 draw calls (unchanged); coin 25 particles (was 18), 2 draw calls
(unchanged), overdraw 0.126 (was 0.055); mobile tier 300 / 6 / 2.
