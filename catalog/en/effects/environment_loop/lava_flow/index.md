# Lava flow · Environment loop | Tavlei FX

Lava flow · Environment loop · Toon / Realistic · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/lava_flow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/lava_flow

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/lava_flow/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('environment_loop/lava_flow:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/lava_flow", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/lava_flow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/lava_flow/toon.fx.json)

Duration  16 s
Phases  loop

### Asset provenance

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)

## Realistic

fire

three.js

```js
const handle = fx.loop('environment_loop/lava_flow:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/lava_flow", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/lava_flow/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/lava_flow/realistic.fx.json)

Duration  16 s
Phases  loop

### Asset provenance

- [textures/procedural/zone_surface_coat.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_surface_coat.png.provenance.json)
- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## More in this family

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/candle/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
