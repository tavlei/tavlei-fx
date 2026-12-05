---
kind: decision
captured: '2026-12-05T19:25:49+03:00'
by: cli
author: denmalbas007
refs:
- runtimes/web/src/modules/shapes.ts
---
FXIR sphere spawns uniform in volume, circle uniform in area (Unity's shape module as is). The web remaps quarks' radius*u (shapes.ts); Unity's ShapeRadius.Remap toward quarks was removed. Death sub emitters fire for every particle that ends, ground kills included: web collision lets a killed particle live to the end of its step so EmitSubParticleSystem sees it; Unity drives death entries as Manual triggers (Modules/DeathTriggers) because Unity's own Death trigger skipped collision kills and SetParticles removals. Unity ground collision is a point (radiusScale 0), as on the web.
