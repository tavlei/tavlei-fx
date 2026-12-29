# Xp orb · Pickup / collectible | Tavlei FX

Xp orb · Pickup / collectible · Toon · Arcane · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/xp_orb/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/xp_orb

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/xp_orb/events.json)

## Toon

arcane

three.js

```js
const handle = fx.loop('pickup/xp_orb:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/xp_orb", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/xp_orb/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/xp_orb/toon.fx.json)

Duration  1.6 s
Phases  loop → proc

## More in this family

- [pickup/gem · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/gem/index.md)
- [pickup/mana_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/mana_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
