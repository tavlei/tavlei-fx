# Bubble · Projectile | Tavlei FX

Bubble · Projectile · Toon · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bubble/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bubble

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bubble/events.json)

## Toon

poison, water

three.js

```js
fx.play('projectile/bubble:poison', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bubble", from: transform, to: target, element: "poison", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bubble/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bubble/toon.fx.json)

Duration  1.7 s
Phases  anticipation → travel → impact → linger

## More in this family

- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/lance/index.md)
- [projectile/lob · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/lob/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
