# Gem · Pickup / collectible | Tavlei FX

Gem · Pickup / collectible · Toon · Arcane · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/gem/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/gem

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/gem/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('pickup/gem:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/gem", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/gem/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/gem/toon.fx.json)

Duration  1.6 s
Phases  loop → proc

## More in this family

- [pickup/mana_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/mana_orb/index.md)
- [pickup/xp_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/xp_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
