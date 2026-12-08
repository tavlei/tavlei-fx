---
kind: session
captured: '2026-12-08T20:02:06+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx, toon style. Batches b058 through b060 (worktree `fx-b060-toon-mac`): authoring, critic rounds, and merges of 10-effect batches.

**Decisions:**
- Each batch runs in three critic rounds. Effects that still fail after round 3 go into the PR marked "escalated" rather than being dropped (cone/sonic in b058, movement/glide in b059).
- Before a batch starts, register a claim on Danilo's PC to avoid overlap. Release it after the merge.
- Authors fix known weak spots before the critic sees the effect, to save a round.
- Brief authors with the most common critic complaints (see Gotchas) at the start of a batch. Done for b060, after b059's weak first round.
- Telegraph effects stay at the target point. The scatter zone offset was rejected for this reason.
- Glide effect stays at its attachment point. Shifting it forward by 0.35 m was rejected; tails get shortened instead.
- Move to the realistic style after b060. About 50 toon cells remain blocked by Danilo's batches b051–b055.

**Design changes:**
- b058 cone/sonic got a second layer of dark cloud puffs behind the source. The brief allows only sparks and rings for the neutral variant, so this is a possible brief violation to recheck.
- b059 weather/shooting_stars: the ring on spawn was removed. The head now pops in with overshoot, and a small gold star flashes above it.
- b059 status/shrink: hoops now cycle one at a time, from about 1.9× body width down to a point, with side brackets.

**Tuning:**
- telegraph/scatter: zone radius 1.38 m (was larger); circles 20% smaller.
- telegraph/square: draw calls cut from 20 to 16 for the mobile budget.
- status/focus: 2 draw calls, 16 particles.
- status/doom: 5 draw calls, 30 particles (mobile-safe).
- Pass threshold appears to be a score of 7.0 or higher. movement/sprint at exactly 7.0 passed.

**Gotchas:**
- White or light cores and pale outlines vanish on light backgrounds. Fix with a dark outline or a darker tier. The neutral variant is the usual failure.
- Final frames must be empty. Critics penalize any leftover point, ring, or spore. Items that vanish in one frame also get penalized, so fade in steps.
- Loops need a seamless restart. Repeating identical hoops or identical spore lifetimes/directions gets flagged as monotony.
- Rings that grow and shrink in alternation, or that jump size, are a common penalty. Hold size, or animate one clean in/out.
- Pop needs visible overshoot. Small effects with weak pop get called out.
- Compressing a dying head to a point leaves a square artifact. Remove it fully instead.
- Separating glide bands into individual drops fixed the "beads" look but kept them from touching.
- Symmetrical paint splats read as emblems. Use irregular tongues and blobs.

**Playtest / feedback:**
- b058 round 1: 5 of 10 passed. Round 3 result: 9 of 10 passed (incl. sanctuary 7.5, heal 7.5, star_burst 7.7). cone/sonic escalated at 6.5, with leftover arc fragments, a flat wave rhythm, and a weak second layer.
- b059 round 1: only 3 of 10 passed (splash/dive 7.3, level_up/stat_up 7.3, status/enlarge 7.0). Round 2: summon/clone 7.3, weather/spores 7.2. Round 3: 9 of 10 passed overall. Final scores: shooting_stars 7.7, dive 7.3, stat_up 7.3, clone 7.3, spores 7.2, enlarge 7.0, paint 7.0, shrink 7.0, wall_run 7.0. movement/glide escalated at 6.5 (ribbons end as stubs, no pop on spawn, no flight rhythm).

**State of work:**
- b058: merged, PR #286. Toon coverage 429/505. Claim released.
- b059: merged, PR #287 (`scripts/check` passed, 301 tests). Toon coverage 439/505. Claim released.
- b060 (`fx-b060-toon-mac`): 9 of 10 effects written and fixed, critics not yet run.
  - Done: line_wave/tidal, world_ui/cooldown_ring, telegraph/cross, telegraph/arrow, telegraph/square, telegraph/scatter, status/focus, status/doom, status/levitate.
  - Pending: screen/ink_splat, the last author, still working.
- About 6 toon cells remain free after b060.

**Open questions:**
- Should cone/sonic's neutral-variant clouds be removed to match the brief? Recheck before the next sonic iteration.
- Glide was escalated after 3 rounds. Revisit its ribbon rhythm and spawn pop when the batch is next touched.
- Batches b051–b055 (Danilo's PC) hold about 50 toon cells. Confirm their status before the realistic-style push.
- Does the b060 round 1 pass rate beat b059's 3 of 10? The new briefing notes are meant to help.
