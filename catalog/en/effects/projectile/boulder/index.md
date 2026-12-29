# Boulder · Projectile | Tavlei FX

Boulder · Projectile · Toon · Earth · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/boulder/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/boulder

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/boulder/events.json)

## Toon

earth

three.js

```js
fx.play('projectile/boulder:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/boulder", from: transform, to: target, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/boulder/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/boulder/toon.fx.json)

Duration  1.35 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bolt · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bolt/index.md)
- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/boomerang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
