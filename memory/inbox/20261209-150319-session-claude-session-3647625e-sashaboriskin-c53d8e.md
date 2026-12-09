---
kind: session
captured: '2026-12-09T15:03:19+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx VFX library, batch b065-realistic-mac (worktree `fx-b065-realistic-mac`). Ten parallel authors are producing a realistic-style effects batch, mostly magic.

**Decisions:**
- Main smoke is built from `smoke_column_a/b`. `smoke_plume` is only for small dust near the ground.
- `smoke_cloud/signal` is the key check for the new smoke, since it has a smoke column at the center.
- Magic effects should read as light and matter, not as vector UI graphics. This rule was added because most of the batch is magic.
- Authors and their effects: lava_flow and smoke_cloud/signal (environment and smoke), laser and bow (muzzle effects), ritual and seal (magic circles), halo and runes (auras), disintegrate (death), glyphs (environment magic).

**Design changes:**
- Magic visual direction: light and material over flat interface-style visuals.

**Gotchas:**
- glyphs tints its smoke with colorOverLifetime, not the material ramp. This may break the `flipbook-assets` test, which requires white keys. Needs verification on the build.

**Playtest / feedback:** None yet.

**State of work:**
- Batch b065-realistic-mac is running. 9 of 10 authors are done (signal, laser, and the others). seal is still in progress.
- Danila's PC is offline (last seen on Tailscale 12 hours ago). The batch claim is recorded only locally. It must be registered on that PC once it is back online. Nobody else can generate on that PC meanwhile, so there are no effect conflicts.
- Not started: batch assembly, critic review, `scripts/check`, PR, merge.

**Open questions:**
- Does glyphs break `flipbook-assets` because of colorOverLifetime tinting? Check on the build and fix if needed.
- Register the batch claim on Danila's PC when it comes online.
- Wait for seal to finish, then assemble the batch and run up to three critic rounds, `scripts/check`, PR, and merge.
