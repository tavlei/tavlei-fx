---
kind: gotcha
captured: '2026-12-05T17:34:53+03:00'
by: cli
author: denmalbas007
refs:
- docs/reports/2026-12-06-flipbooks-v3/README.md
---
The video-gen round 2 batch (PR #201) cut loop atlases with --tail-fade 0.5 on top of --loop --crossfade 8, so every loop fades to nothing at its end and pops at the seam (seam stats are taken before the fade). Recut loops from clip.mp4 without --tail-fade (C:/tavlei-gen/atlases/v3/k6lite). Library loops play without restarts by starting a copy every clip length (64/fps), life two lengths, triangle alpha fade: the two live copies show the same frame and sum to 1 (additive).
