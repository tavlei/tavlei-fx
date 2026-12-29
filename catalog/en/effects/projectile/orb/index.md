# Orb · Projectile | Tavlei FX

Orb · Projectile · Toon / Realistic · Fire · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/orb

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orb/events.json)

## Toon

fire, ice

three.js

```js
fx.play('projectile/orb:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/orb", from: transform, to: target, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orb/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orb/toon.fx.json)

Duration  2 s
Phases  anticipation → travel → impact → linger

## Realistic

lightning

three.js

```js
fx.play('projectile/orb:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/orb", from: transform, to: target, element: "lightning", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orb/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orb/realistic.fx.json)

Duration  2 s
Phases  anticipation → travel → impact → linger

### Asset provenance

- [textures/flipbooks/k6lite/plasma_ball_s571.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/plasma_ball_s571.png.provenance.json)

## More in this family

- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/cannonball/index.md)
- [projectile/comet · Projectile](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/comet/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
