---
kind: session
captured: '2026-12-09T02:40:55+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** Realistic-quality VFX batch b064 in tavlei-fx. Round-3 fixes for 10 effects, critic review, merge to main, and whether the next step should be a new smoke texture or more realistic batches.

**Decisions:**
- Batch b064 was merged as [PR #292](https://github.com/tavlei/tavlei-fx/pull/292). All 10 effects went into main, but only 3 passed critic review. The other 7 are marked as escalated.
- The aura/wings recolor was removed. Color is now set only by the brightness-based palette. The recolor broke the `scripts/check` test, which forbids recoloring flipbook flame sprites from a ready animation.
- Proposed, not yet decided: make a new smoke texture before running more realistic batches. The reasoning is that most escalations share the same complaint, so authors' fixes won't solve it.

**Gotchas:**
- `scripts/check` failed on aura/wings before merge because tail feather tips were recolored to brown. The fix is in the PR. The critic scored the pre-fix version, and the PR description says so.
- Smoke looks flat in most escalations: it is built from identical round puffs with no top lighting. The suspected root cause is the smoke texture itself. It has few shape variants and no thin, ragged streams. Even the mandatory smoke recipe from meteor didn't fix this.
- aura/steam breaks into grey discs on light backgrounds.

**Playtest / feedback:**
- Critic scores for b064 (threshold for pass is not stated in the session): projectile/shuriken 7.2 and shield/deflect 7.2 passed, and environment_loop/embers 7.0 passed.
- Escalated: projectile/spear 6.8, spawn/drop_pod 6.7, aura/wings 6.7, aura/rage 6.5, environment_loop/burning_wreck 6.5, death/melt 6.3, aura/steam 6.2.
- Over the last three batches, 7 of 30 effects passed. The most common objection is flat smoke with no top lighting.

**State of work:**
- Done: round-3 fixes for all 10 effects in batch b064. Merged in PR #292. `scripts/check` passes. The batch on Danila's PC is released.
- Realistic coverage rose from 132 to 152 of 385 effects.
- Not started: a new smoke texture. The plan is to generate it on the 4090, the same way earlier flipbook textures were made.

**Open questions:**
- Should the team make a new smoke texture first, or continue realistic batches as before? The assistant recommends starting with the texture, since the project rules put quality above quantity and the current approach mostly ships escalated effects.
- Does the critic's pass threshold need to be recorded for future reference? The session shows scores but not the cutoff.
