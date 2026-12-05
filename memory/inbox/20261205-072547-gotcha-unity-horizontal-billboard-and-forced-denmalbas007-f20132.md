---
kind: gotcha
captured: '2026-12-05T07:25:47+03:00'
by: cli
author: denmalbas007
refs:
- runtimes/unity/Runtime/Core/RenderSemantics.cs
- runtimes/unity-testbed/ProjectSettings/QualitySettings.asset
---
Shuriken HorizontalBillboard draws a quad startSize/sqrt(2) across (baked mesh); three.quarks draws size, so Unity scales horizontal start size by sqrt(2) (RenderSemantics.UnityStartSizeScale). The testbed Ultra quality forced anisotropic filtering on, the web samples with anisotropy 1: ground runes drew crisp in Unity. Testbed now uses per-texture aniso, FxTextures anisoLevel 1. Found in parity run 7.
