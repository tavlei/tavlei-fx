# Glyphs · Environment loop | Tavlei FX

Glyphs · Environment loop · Toon / Realistic · Fire · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/glyphs/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/glyphs

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/glyphs/events.json)

## Toon

fire, ice

three.js

```js
const handle = fx.loop('environment_loop/glyphs:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/glyphs", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/toon.fx.json)

Duration  8 s
Phases  loop

### Asset provenance

- [textures/toon/rune_jera_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_out.png.provenance.json)
- [textures/toon/rune_jera_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_body.png.provenance.json)
- [textures/toon/rune_jera_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_core.png.provenance.json)
- [textures/toon/rune_dagaz_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_out.png.provenance.json)
- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_out.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/toon/rune_thurs_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_out.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)
- [textures/toon/rune_thurs_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_core.png.provenance.json)

## Realistic

fire, ice, neutral

three.js

```js
const handle = fx.loop('environment_loop/glyphs:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/glyphs", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/realistic.fx.json)

Duration  8 s
Phases  loop

### Asset provenance

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/toon/rune_jera_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_body.png.provenance.json)
- [textures/toon/rune_jera_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_core.png.provenance.json)
- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)

## More in this family

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/candle/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
