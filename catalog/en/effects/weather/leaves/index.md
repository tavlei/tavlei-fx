# Leaves · Weather | Tavlei FX

Leaves · Weather · Toon / Realistic · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/leaves/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/leaves

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/leaves/events.json)

## Toon

nature

three.js

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/leaves", transform, element: "nature", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/toon.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Realistic

nature

three.js

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/leaves", transform, element: "nature", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/realistic.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/far_leaves.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/far_leaves.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)
- [textures/procedural/leaf_tumble_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_b.png.provenance.json)

## More in this family

- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/petals/index.md)
- [weather/spores · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/spores/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
