---
kind: gotcha
captured: '2026-12-05T07:03:39+03:00'
by: cli
author: denmalbas007
---
A Unity Library built fresh in a new worktree (06.12) fails BatchRenderTests with 'Host type is not matching any asset type ... TraceRenderingLayerMask.urtshader' at the first Camera.Render. Fix: copy Library from a working worktree (unity-parity-2, ~1.5 GB) instead of building fresh.
