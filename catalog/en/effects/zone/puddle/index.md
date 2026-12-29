# Puddle · Zone / ground hazard | Tavlei FX

Puddle · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/puddle/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/puddle

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/puddle/events.json)

## Toon

dark, fire, holy, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/puddle:poison', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/puddle", transform, element: "poison", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/toon.fx.json)

Duration  2.8 s
Phases  intro → loop → outro

## Realistic

fire, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/puddle:water', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/puddle", transform, element: "water", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/realistic.fx.json)

Duration  5.1 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/zone_puddle_sheen.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_sheen.png.provenance.json)
- [textures/procedural/zone_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_bubble.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_column_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_column_r5_s704.png.provenance.json)
- [textures/procedural/zone_mist_wisps.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mist_wisps.png.provenance.json)

## More in this family

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/mine/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/trap/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
