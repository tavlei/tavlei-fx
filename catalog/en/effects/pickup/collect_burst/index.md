# Collect burst · Pickup / collectible | Tavlei FX

Collect burst · Pickup / collectible · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/collect_burst

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('pickup/collect_burst:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/collect_burst", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/collect_burst/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/collect_burst/toon.fx.json)

Duration  1.6 s
Phases  loop → proc

## More in this family

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/coin/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/key/index.md)
- [pickup/magnet_trail · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/magnet_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
