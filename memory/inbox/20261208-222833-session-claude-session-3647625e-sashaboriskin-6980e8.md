---
kind: session
captured: '2026-12-08T22:28:33+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx realistic VFX factory, batch b062-realistic-mac (10 effects). The session covered the round-1 and round-2 critic loops and the LAST-round fixes.

**Decisions:**
- Every b062 author gets detailed fix messages after round 1 and again on the LAST round (round 2 → 3). The shared guidance points to the shipped realistic references (airburst, finisher, cannonball, steam, meteor) as examples for lit smoke and debris.
- Effects that still fail after round 3 go into the PR as escalate, as in earlier factory batches. They are not held back.

**Gotchas:**
- Critics keep marking smoke as unlit, even after the round-1 fixes. This is the most common blocker for realistic effects. Authors should take the smoke texture from an already-lit top side, as in the shipped meteor.

**State of work:**
- b062-realistic-mac, round 1: all 10 effects were critiqued and failed (author-fix). Fixes were sent and committed by all 10 authors.
- Round 2: all 10 failed again, with scores from 5.8 to 6.8. Firebomb, cluster and counter are closest to the 7.0 pass threshold, each at 6.8. Round-2 scores are recorded and committed.
- LAST-round fixes were sent to all 10 authors.
- Round 3: armored and counter are ready (2 of 10). The other 8 are still working.
- Not started yet: rebuild after the round-3 commits, final critics, `scripts/check`, PR, squash merge, claim release.

**Open questions:**
- Will any effect reach a mean of 7.0 on round 3, or will the whole batch escalate? The current evidence suggests most will escalate.
- Realistic effects score lower than toon effects in this factory. Does the lit-smoke requirement need a clearer rule or a better reference set in `docs/style/realistic.md`?
