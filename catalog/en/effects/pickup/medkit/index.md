# Medkit · Pickup / collectible | Tavlei FX

Medkit · Pickup / collectible · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/medkit/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/medkit

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/medkit/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('pickup/medkit:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/medkit", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/medkit/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/medkit/toon.fx.json)

Duration  2.4 s
Phases  loop → proc

## More in this family

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/key/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
