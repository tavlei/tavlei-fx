---
kind: session
captured: '2026-12-09T15:28:14+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx VFX library, review round 1 of 10 newly written effects (critic scoring and author fixes).

**Decisions:**
- Critic review is a gate: each effect needs an average of at least 7.0 to pass. Round 1 passed none.
- Instead of sending each author only their own notes, the batch-wide error list went to all 10 authors:
  - paint smoke with a dark-to-light ramp, not one flat color;
  - draw embers as short streaks, not dots;
  - remove hard gray decals on light backgrounds;
  - break up overly clean rings.
- Round 2 starts only after all fixes are in and the batch is rebuilt.

**Tuning:**
- Round 1 average scores ranged from 5.5 to 6.8, against a pass threshold of 7.0.
- Known scores: disintegrate 6.8 (closest to passing), lava_flow 6.3, Bow 6.0.

**Gotchas:**
- The new smoke texture alone did not fix the "flat smoke" problem. Smoke failed the "is it lit" check on almost every effect.
- Root cause appears to be how authors paint smoke: signal's smoke is one saturated orange-red fill, so the atlas holds almost no lighting information. A gray version of the same signal effect reads well, which suggests the issue is the color painting, not the texture or the shape.

**Playtest / feedback:**
- The critic rejected all 10 effects in round 1 (average 5.5–6.8).
- Main complaints: smoke looks flat and unlit, embers look like dots, hard gray decals sit on light backgrounds, and rings are too clean.

**State of work:**
- Done: all 10 effects written; round 1 critic review complete (no passes).
- In progress: author fixes, 2 of 10 reported done as of the last update.
- Next: rebuild the batch once all fixes land, then run round 2 critics.

**Open questions:**
- Does the dark-to-light smoke ramp fix the lighting check across effects, or is it specific to signal's palette?
- Will disintegrate (6.8) pass round 2 with its current fixes?
- What is the specific cause of Bow's low score (6.0)? The round 1 notes don't say.
- Should the batch-wide list become a standing style guide for future effects?
