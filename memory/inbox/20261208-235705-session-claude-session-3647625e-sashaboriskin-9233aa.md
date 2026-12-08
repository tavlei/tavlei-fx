---
kind: session
captured: '2026-12-08T23:57:05+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** Realistic-style VFX in tavlei-fx (worktree `fx-b063-realistic-mac`). The session merged batch b062 and ran batch b063: explosion/shrapnel, five slashes, and four projectiles, through critic rounds.

**Decisions:**
- Merged b062 (PR #290) even though only 1 of 10 effects passed the critic. The 9 escalated effects were included with a short reason each in the PR body. Recommendation: fix or remove them before release.
- Claimed b063 on Danila's PC; no overlap with other batches.
- Spawned b063 authors with b062 lessons baked into their instructions (smoke, fire, scale, light backgrounds).
- Critic pass threshold is 7.0. Effects that still fail after the third round are escalated rather than force-passed.

**Tuning:**
- Realistic coverage: 132/385 after b062.
- Smoke palette reference: the meteor effect (passed at 7.2) uses dark smoke with a lightest tone around #847a74. b063 authors were directed to this recipe.

**Gotchas:**
- Smoke that is light, cream, or light grey reads as glowing rather than lit on a dark background. This was the main failure across b063.
- Smoke built from identical round puffs gets flagged as stamped. Playing the smoke texture across the full particle lifetime makes the shape change over time and avoids this.
- Smoke larger than the hit itself is penalized.
- Slash arcs that are flat and symmetric read as "game-like" to critics. Round 1 also flagged slashes as visible on only 1 of 12 frames.
- Explosion/shrapnel round 2: a hard vertical line through the middle of the cloud was flagged.
- Merge conflicts were in generated files; resolved by rebuilding rather than hand-merging.

**Playtest / feedback:**
- Critic feedback (no player playtests in this session):
  - Round 1 (b063): 0 of 10 passed; scores 5.7–6.7. Common failure was smoke.
  - Round 2 (b063): 2 passed (projectile/comet 7.2, slash/plunge 7.0); the other 8 scored 6.3–6.8.
  - Round 3 (b063): slash/chop passed at 7.2; slash/cleave escalated at 6.8 because smoke still reads as flat, identical puffs.
- b062 round 3: impact/multi_hit passed at 7.0; the other 9 scored 5.8–6.8.

**State of work:**
- **b062:** Done and merged as PR #290. `scripts/check` passed before merge. The b062 claim on Danila's PC was released and main was pulled.
- **b063:** In progress. Batch contents:
  - explosion/shrapnel
  - slash/cleave, dual, chop, plunge, quick
  - projectile/comet, fuse_bomb, spread, boomerang
- **b063 status after round 3:**
  - Passed: projectile/comet, slash/plunge, slash/chop.
  - Escalated: slash/cleave (6.8).
  - Pending final scores: explosion/shrapnel, slash/dual, slash/quick, projectile/spread, projectile/fuse_bomb, projectile/boomerang.
- All round scores are committed. Fix notes are in `/private/tmp/claude-501/s/222472902875/scratchpad/b063-fixnotes.md`.

**Open questions:**
- Before release, should the 9 escalated b062 effects be fixed or removed from PR #290?
- Does the smoke-palette recipe (dark tones, texture across full lifetime) generalize well enough to fix the flat-smoke failure across remaining effects, or does it need per-effect tuning?
- How should slash/cleave be handled now that it is escalated? Options are another fix round or removal from the batch.
- Final scores for the six pending b063 effects are still needed before the batch can be wrapped up.
