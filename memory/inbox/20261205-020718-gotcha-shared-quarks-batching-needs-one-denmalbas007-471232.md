---
kind: gotcha
captured: '2026-12-05T02:07:18+03:00'
by: cli
author: denmalbas007
refs:
- runtimes/web/src/batch.ts
- runtimes/web/src/modules/mesh.ts
---
createFx draws every play in one FxBatch (one quarks renderer per Fx). quarks batches systems only when instancingGeometry is the same object, so mesh geometry is canonical per (emitter id, mesh ref); keyed without the emitter id, two emitters of one play merged into one batch and beam/shield renders changed. Each call still builds its own geometry first (uuid draws are pinned). Systems step through a per-play Lane that mirrors quarks' re-register order, so single-play renders stay byte-identical; the render harness uses the shared path.
