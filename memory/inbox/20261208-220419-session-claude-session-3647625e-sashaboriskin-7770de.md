---
kind: session
captured: '2026-12-08T22:04:19+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** Batch-driven VFX authoring and critic review for tavlei-fx, covering toon-style batches b060 and b061 (merged) and realistic-style batch b062 (in progress).

**Decisions:**
- Each batch runs up to 3 critic rounds. Effects still failing after round 3 go into the PR marked "escalated" (done for `telegraph/scatter` in b060).
- Pass rule: mean score at or above 7.0, all automatic checks passing, and the style checks passing, including value/colour (floor 6) and the light-background check.
- Cell reservations live in a shared list on Danila's machine. Batches must not overlap other people's open batches (b051–b055 are still open).
- Moved to realistic style once free toon cells ran out. b061 took the last 6 free toon cells.
- Commit the batch file before every factory build (see Gotchas).
- Toon style does not allow blurred glows.

**Design changes:**
- Toon impacts must be the brightest moment on screen. Near-white charge bands and rims must be dimmed so they don't compete with the hit (b060 telegraph effects).
- Outros should step down over several frames, not vanish in one frame. This came up in most b060 effects.
- `celebration/coin_shower`: rings and sparks are gold, not grey. Coins scatter without mirrored pairs.
- `screen/dizzy`: no white flash at the start. Palette is lilac.
- `world_ui/hit_marker`: blurred glow removed. Exit runs in three steps.

**Tuning:**
- Draw-call budget per effect: 16 max.
  - `coin_shower` went from 18 to 15 draw calls by rotating only 4 of 16 coins, the rest face the camera.
  - Later, with 22 coins, it came to 12 draw calls.
- `coin_shower` coin count: 24 → 22 (b061 round 2), to spread them out.
- `dizzy` inner ring: 4 → 2 serpents, to fit the budget. Star count is about 6.
- Round-1 scores, b061: `spawn_point` 7.5, `balloons` 7.3, `guide_path` 6.7, `hit_marker` 6.8, `coin_shower` 6.7, `dizzy` 5.8.
- Round-2 scores, b061: `guide_path` 7.2, `hit_marker` 7.2, `coin_shower` 6.7, `dizzy` 5.7.
- b060 final scores ranged from 7.0 to 7.3 for the passing effects. `telegraph/scatter` was escalated at 6.8.

**Gotchas:**
- A factory build reverted an uncommitted batch file, wiping the recorded round-1 scores. They had to be re-recorded. Commit the batch file before each build.
- Critic verdict mismatch: `telegraph/cross` scored 7.2 with all axes passing, but the critic still wrote "revise". The verdict was corrected to pass on re-prompt with scores unchanged. Check verdicts against the rule, not just the mean.
- Animated GIFs render only their first frame. Critics judge motion from the contact sheets (12 frames), so motion feedback is limited.
- Light backgrounds turn near-white rims and white fills grey or invisible. This is the most common value/colour failure.
- A top-down camera flattens dashed paths, so point spacing in `guide_path` is barely visible.
- `tools/cli/bin/tavlei-fx.mjs` shows a file-mode change only (permission bits, content untouched). Revert it at the next build.
- After b061 merged, branch b062 fell behind main. Pull main and regenerate generated files before opening the PR.
- The built-in ring texture gives a grey fill on light backgrounds (seen in `celebration/balloons`). Likely a render issue, not yet investigated.

**Playtest / feedback:** No player feedback recorded. Only critic reports and author self-assessments.

**State of work:**
- **b060 (toon):** Merged as PR #288. 9 of 10 passed. `telegraph/scatter` escalated at 6.8. Cells released.
- **b061 (toon):** Merged as PR #289. All 6 passed. Last toon free cells used. `scripts/check` passed.
- **b062 (realistic):** 10 effects written and rendered: `impact/punch`, `impact/backstab`, `impact/armored`, `impact/counter`, `impact/multi_hit`, `impact/bite`, `explosion/firebomb`, `explosion/cluster`, `explosion/delayed`, `explosion/demolition`. Round-1 critics are running. Branch is behind main and needs regeneration before PR.
- **Coverage:** Toon has 50 cells still held by Danila's open batches b051–b055. Realistic was 122 of 385 before b062. With b062 it is 132 of 385, so 253 remain.

**Open questions:**
- Should `telegraph/scatter` ship as escalated, or be reworked? Its weak point is a missing ring, several white fills, and no size pop on markers.
- Is `screen/dizzy` a one-shot or a loop? The brief is ambiguous. Round 1 read it as one-shot and asked for a stepped exit. Round 2 read it as a loop, where the empty last frame looks like flicker. Check the brief.
- What causes the light-to-dark transition in `dizzy`'s first frame? The author did not find it.
- Is the grey fill from the built-in ring texture a render bug that needs fixing across effects?
- Does the final diagonal in `hit_marker` look skewed?
