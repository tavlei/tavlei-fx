---
kind: decision
captured: '2026-12-05T04:05:56+03:00'
by: cli
author: denmalbas007
refs:
- spec/src/palettes.ts
- runtimes/unity/Runtime/Core/Tint.cs
---
Tint fallback (neutral and any non-authored element) no longer min-max normalises each gradient onto the ramp: that flattened bands (one-colour bands went white, smoke went white, flame tips black). Each key keeps its linear luminance and takes the colour of that luminance on the element ramp extended with black and white; bands, hard stops and value order stay as authored. Shared vectors spec/test-vectors/tint.json run in TS and C#; spec/test/tint-bands.test.ts checks order and band count over every effect x element.
