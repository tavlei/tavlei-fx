# Shuriken · Projectile | Tavlei FX

Shuriken · Projectile · Toon / Realistic · Ice · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/shuriken/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/shuriken

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/shuriken/events.json)

## Toon

ice, physical

three.js

```js
fx.play('projectile/shuriken:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/shuriken", from: transform, to: target, element: "physical", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/shuriken/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/shuriken/toon.fx.json)

Duration  1 s
Phases  anticipation → travel → impact → linger

## Realistic

ice, physical

three.js

```js
fx.play('projectile/shuriken:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/shuriken", from: transform, to: target, element: "physical", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/shuriken/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/shuriken/realistic.fx.json)

Duration  2 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/grenade/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
