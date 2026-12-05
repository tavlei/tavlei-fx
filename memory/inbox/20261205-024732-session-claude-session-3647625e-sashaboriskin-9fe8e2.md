---
kind: session
captured: '2026-12-05T02:47:32+01:00'
by: claude-pre-compact
author: sashaboriskin
session: 3647625e-09e0-4ea6-b4b0-970447b969d4
---
**Context:** tavlei-fx (3D VFX library for Unity, Godot, three.js). The session added the README, the showcase arena, and GIF recording for the 7 current effects, and shipped them as PR #151.

**Decisions:**
- Shipped the README, showcase, and GIF script in [PR #151](https://github.com/tavlei/tavlei-fx/pull/151). The repo has no CI checks for PRs, so it can be merged once `scripts/check` passes locally (it did: tests, typecheck, 232 .NET tests).
- The "unknown effect" error message suggests `npx tavlei-fx search`, but the CLI command is `find`. Left the code unchanged and noted it in the PR.
- The README states the project status honestly: a promising prototype, not a finished product.

**Tuning:**
- Showcase characters moved closer together to ±2.4 so fireball and slash fit the tighter camera framing (previous spacing not recorded).
- Characters shrunk to the library's scale. The shield dome is about 0.9 units in radius and centred at the feet, so oversized capsules hid it.

**Gotchas:**
- `npm ci` changed file modes (bin linking). Reverted before committing.
- Showcase setup: run `npm run build -w tavlei-fx` first, then `npm i && npm run dev` in `examples/showcase`.
- Deterministic capture uses the `?capture` mode, so effect positions are reproducible when recording GIFs.
- SSH to the RTX 4090 PC (Tailscale) drops on the handshake at port 22. Ping works. That blocks checking services on its localhost and the `/sbs` comparison page, since the comparison clips exist only on that PC.

**Playtest / feedback:**
- Visual quality by effect: light beam, burn, and shield look best. Sword strike and coin look plain. Overall, a good prototype that isn't yet ready to drop into a real game.
- The fireball matches visually between Unity and the browser.
- Cross-engine match check: 2 of 8 variants pass the first automated check.

**State of work:**
- Done: README (with GIFs, engine comparison, API, status table, roadmap and risks), `examples/showcase` (effects on keys 1–7, verified in browser with no console errors), `record-gifs.mjs` (8 GIFs, about 5 MB, in `docs/media`).
- Open: PR #151 awaiting merge.
- Blocked: SSH access to the 4090 PC.
- Gallery runs locally on :4800.

**Open questions:**
- Fix SSH to the 4090 PC so the `/sbs` page and its clips can be checked.
- Fix the `search`/`find` mismatch in the error message.
- Scope: 7 effects exist against a planned catalogue of 835. The effect factory meant to produce them at volume is not built. Whether it can deliver several good-quality effects per day decides whether the project succeeds.
