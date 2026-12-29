# Plasma · Muzzle flash | Tavlei FX

Plasma · Muzzle flash · Toon · Lightning · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/plasma/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/plasma

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/plasma/events.json)

## Toon

lightning, tech

three.js

```js
fx.play('muzzle/plasma:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/plasma", from: transform, to: target, element: "lightning", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/plasma/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/plasma/toon.fx.json)

Duration  0.41 s
Phases  impact → dissipation

## More in this family

- [muzzle/laser · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/laser/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/magic/index.md)
- [muzzle/bow · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/bow/index.md)
- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/cannon/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
