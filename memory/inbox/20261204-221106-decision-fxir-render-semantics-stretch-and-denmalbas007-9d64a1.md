---
kind: decision
captured: '2026-12-04T22:11:06+03:00'
by: agent
author: denmalbas007
refs:
- spec/src/semantics/render.ts
- runtimes/web/src/quarks-patch.ts
---
Decided in #53 (decision by Claude, FXIR was ambiguous): a stretched quad is size wide and size + speed*stretch long (stretch in seconds). Colours are sRGB hex, intensity scales linear colour, blending is in linear light, output sRGB-encoded. Unity: lengthScale 1, velocityScale stretch. Web: quarks shaders patched (stretch length; colorspace_fragment) and the reference render draws into a linear half-float target + OutputPass. Gotcha: three converts setClearColor for the target bound at call time; use scene.background with render targets.
