---
kind: session
captured: '2026-12-08T18:12:53+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx, toon-mac style VFX library. Batch b057 (10 effects) went through author, critic, and fix rounds and merged as PR #285. Batch b058 started afterward.

**Decisions:**
- Effects that failed a critic round go back to the same author, who keeps the context. Each effect gets up to 3 rounds, then escalates to a human.
- Authors and critics run on Opus. Authors get a list of typical critic complaints up front. This raised first-round passes to 5 of 10 in b057, versus 1 of 10 in b056.
- Pass threshold: mean of at least 7.0, with technical at 7 or higher. Only b057 has been validated against it so far.
- Point lights are removed from toon effects because their soft gradients look wrong in a cartoon style.
- Weak under-glow under cast/invoke's orb is removed because it reads grey and muddy on light backgrounds.
- The web runtime draws each mesh separately. Hover and chain/link share one swirl set across both elements and drop the centre disc to stay within budget.

**Design changes:**
- `movement/hover`: the loop now starts mid-cycle so frame 1 and frame 12 both show the platform, falling ring, and ground ripple. The ring keeps one colour and fades instead of shifting from indigo to lavender.
- `chain/link`: the bolt is now a continuous zigzag that retracts from the source and re-strikes. The poison variant's drops are round.
- `teleport/recall`: rings and ripples fade in clear steps, the neutral variant gets ground puffs, and the wind-up is shorter.
- `cast/invoke`: the bolt is thin, swells to 1.45× in frame 2, and the release ring darkens and fades out. Charge rings live for two beats each and never blink.
- `cone/sonic` (b058): arcs fan out 1.8 m from the character, brightest at the mouth and darkening with distance.

**Tuning:**
- `cast/invoke` draw calls: 11 against a PC budget, with a mobile limit estimated at 6. Not yet resolved.
- `movement/hover` draw calls: 20 → 16 target, by sharing swirls and removing the centre disc.
- `chain/link` draw calls: 17 against a budget of 16. Fixed by removing the impact ring.
- `teleport/recall` dash flash: 1.2 s → 0.38 s.
- `cone/sonic`: 7 draw calls, within budget.

**Gotchas:**
- Translucent fade strips turn grey on light backgrounds. This was the most frequent complaint. Fix: a dark under-layer, and fading that darkens instead of only lowering alpha.
- Fixed-position zigzag turns are tuned for a 2 m distance (`dash/zigzag`, and `chain/bounce` which already exists in the library). They do not stretch to other distances.
- Web runtime: each mesh is one draw call, so mesh-heavy effects blow the budget quickly.
- `scripts/check` needs more Node memory than the default.
- GIF export shows only its first frame, so critics judged motion from contact sheets. Authors also sometimes review only 2 of 4 sheets, so check the full set.

**Playtest / feedback:** Recurring critic complaints across b057 that are now in the author checklist:
- Fades that go grey on light backgrounds.
- Everything disappearing at once in the final frame.
- Middles that blink, strobe, or freeze.
- Seams in looping effects.
- Lightning that reads as a static straight tube or as crude doodles.
- Impact or release peaks that are too weak.

**State of work:**
- **b057: done.** PR #285 merged to main, all 10 effects passed. Round 1 passes: `nova/sonic`, `dash/zigzag`, `beam/heal`, `aoe/bramble`, `level_up/evolve`. Round 2: `weapon_trail/crackle`, `movement/hover`. Round 3: `teleport/recall` (7.5), `chain/link` (7.2), `cast/invoke` (7.0). Claim released.
- **Coverage:** toon 419 of 505 cells. After b058, 26 free cells remain.
- **b058-toon-mac: in progress.** Claim recorded on this machine, no overlap with Danila's batches. 10 effects planned: `zone/slow_field`, `pickup/food`, `celebration/star_burst`, `cone/gust`, `cone/sonic`, `chain/heal`, `sky_strike/rockfall`, `zone/sanctuary`, `movement/sprint`, `movement/wall_jump`. Done so far: `cone/sonic` (commit 22257f4b), and `chain/heal` (Unity file to be committed during the full build before critic review). Eight authors still working.

**Open questions:**
- `chain/link`: the new zigzag can't re-strike within the 16-draw budget, so it re-strikes three times along the same path. A critic may still call it static.
- `cast/invoke`: the star's release peak first appears in frame 12, so the "pop" may read as weak. The draw-call budget is unresolved.
- `teleport/recall`: a small grey ring remains in frame 11 on light backgrounds.
- Batches b051–b055 from Danila still hold 50 cells and have shown no movement for about a day. Needs a follow-up.
- Confirm the mobile draw-call limit (estimated at 6) against real budgets.
