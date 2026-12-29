# Chest open · Pickup / collectible | Tavlei FX

Chest open · Pickup / collectible · Toon · Holy · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/chest_open

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/events.json)

## Toon

holy, neutral

three.js

```js
const handle = fx.loop('pickup/chest_open:holy', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/chest_open", transform, element: "holy", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/chest_open/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/chest_open/toon.fx.json)

Duration  2.4 s
Phases  loop → proc

## More in this family

- [pickup/heart · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/heart/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
