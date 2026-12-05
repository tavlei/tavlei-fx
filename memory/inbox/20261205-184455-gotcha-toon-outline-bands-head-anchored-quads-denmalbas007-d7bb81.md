---
kind: gotcha
captured: '2026-12-05T18:44:55+03:00'
by: cli
author: denmalbas007
refs:
- spec/src/bands.ts
- docs/reports/2026-12-06-outline-offset/README.md
---
Toon outlines built as 'same particle, bigger size' sit to one side: stretched quads keep their head at the particle, procedural cone/dome start at their base, and an unseen carrier fires one step short of offset/life (0.05 s covers 2 of 3 steps). Build bands with spec/src/bands.ts (carry, capsule) and check with spec/test/toon-outlines.test.ts.
