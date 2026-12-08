---
kind: session
captured: '2026-12-09T00:48:49+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx effect factory, realistic-style batches. Covers b062 and b063 (merged) and the b064 batch in critic round 1 with round-2 fixes pending.

**Decisions:**
- Each batch PR is squash-merged automatically once `scripts/check` passes. Escalated effects still go into the PR, flagged for human review.
- Pass rule: every axis ≥6, readability and technical ≥7, mean ≥7.0. Maximum 3 critic rounds per effect; failing after round 3 means escalate.
- Commits carry no Claude co-author lines (AGENTS.md overrides the default attribution).
- Record the review and commit the factory state before sending the fix to the author.
- Batch claims live in `out/factory/claims.json` on Danilo's PC, reached over SSH via Tailscale. Danilo's batches b050–b055 are not touched.
- PR bodies are written in Russian and list passed and escalated effects with scores and reasons, plus the `scripts/check` result.
- Rejected: a zsh `for` loop over space-separated specs (word-splitting broke it). Prompts are written inline instead.

**Tuning:**
- Realistic meteor smoke recipe (reference `effects/sky_strike/meteor/realistic.fx.ts`, passed 7.2) is now mandatory for realistic authors:
  - smoke_plume uses `textureSheet {cols:8, rows:8, frames:64, mode:'lifetime', cycles:1}`.
  - SOOT ramp `#2a2522→#4a423e→#847a74`; DUST ramp `#16120f→#2c261f→#564a3e`.
  - Column emitter: bursts 3/2/2/2 between 0.12 and 0.75 s, size 1.6–2.1, rotation ±25, sizeOverLifetime `[[0,0.6],[0.4,1],[1,1.35]]`, velocity [0.15,0.75,0], order -1.
  - Lobes emitter: fireball_burst 2+1 on the BLACKBODY ramp.
- Slash rules: ragged, asymmetric arcs; readable within 2–3 sampled frames; duration about 1.5–1.8 s.
- Draw-call budget per effect: ≤16. Fix rounds are capped at 3, with "LAST fix round" flagged for round 3.

**Gotchas:**
- Merging `origin/main` conflicts in generated files (e.g. `FxIds.g.cs`). Fix: `git checkout --theirs` on the conflicted files, then `fx:build`, then commit.
- The worktree's `claims.json` may lack a batch. The authoritative copy is the main checkout's `out/factory/claims.json`.
- Some fix commits failed the factory check (chop, plunge). Authors needed a follow-up commit.
- An author amended into another author's commit. The tree was correct, and squash-merge makes it harmless, but avoid it.
- Rebuild sequence (run in the worktree, in the background): commit factory state → restore and clean generated dirs → `fx:build` → `fx:check` → commit build → `factory batch run --filter off` → commit factory round state.
- Realistic smoke keeps failing as pale, unlit, identical round puffs, even with the meteor recipe in hand. Slashes fail as clean, symmetric crescents visible in one frame only.
- shrapnel: two gradient colors with near-identical luminance merged visually and failed a `scripts/check` test. Fixed by recoloring.
- shuriken in flight reads as a magic gold star, not steel.
- aura/steam: a dark gray steam cloud reads as a rain cloud, not rising steam. Making it darker was done for light backgrounds.

**Playtest / feedback:**
Critic scores for b064 round 1 (all 10 below 7.0, all sent for revision):

| Effect | Mean | Main critic complaint |
|---|---|---|
| environment_loop/burning_wreck | 6.8 | No heat shimmer; small flame under a large smoke column |
| environment_loop/embers | 6.7 | Smoke rises as a chain of identical unlit round puffs |
| shield/deflect | 6.7 | The shield itself is invisible; reads as a bullet ricochet |
| spawn/drop_pod | 6.2 | Capsule is a flat disk with an even rim; vanishes abruptly |
| projectile/shuriken | 6.0 | Magic gold star, not steel |
| projectile/spear | 6.0 | Spear shaft thinner than a hair; smoke trail dominates |
| aura/wings | 5.8 | Flat orange-brown fire with no hot core |
| death/melt | 5.7 | Remains collapse into a ball instead of a pool |
| aura/steam | 5.3 | Dark cloud like a rain cloud, not rising steam |
| aura/rage | 5.0 | Bright red glowing smoke; whole aura merges into one blob |

Unlit flat smoke was the most common complaint, despite the mandatory meteor recipe.

**State of work:**
- **b062-realistic-mac:** merged as PR #290. One pass (impact/multi_hit 7.0). Nine escalated: armored 6.8, counter 6.8, punch 6.8, firebomb 6.8, backstab 6.7, cluster 6.7, demolition 6.5, delayed 6.2, bite 5.8. Claim released. Coverage afterwards: realistic 132/385, toon 455/505.
- **b063-realistic-mac:** merged as PR #291. Three passed: projectile/comet 7.2, slash/chop 7.2, slash/plunge 7.0. Seven escalated (including explosion/shrapnel, slash/cleave 6.8, slash/dual, slash/quick, projectile/fuse_bomb, projectile/spread, projectile/boomerang). Claim released.
- **b064-realistic-mac:** in progress. Ten realistic effects are written and built, and `fx:check` passes. Round-1 critics are done; all ten are with their authors for round-2 fixes. Claim is registered on the PC. Awaiting fix commits, then rebuild and round-2 critics.

**Open questions:**
- Realistic smoke remains the systemic weakness. Is a different smoke approach needed (lighting, ramps, or a dedicated smoke lesson in the author brief), or are more rounds enough?
- Escalated effects from b062 and b063 are in main and need human eyes. Which should be reworked, and which accepted as-is?
- Realistic coverage gap is 132/385. Which realistic batch comes next after b064?
- Does aura/steam read as steam once it's clearly lit, or does the darkening need reverting?
- Do the round-2 results for b064 clear 7.0, or do more effects escalate at round 3?
