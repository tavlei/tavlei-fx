# Ray · Beam / laser | Tavlei FX

Ray · Beam / laser · Toon / Realistic · Arcane · Dark · Fire · Holy · Lightning · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/ray

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/events.json)

## Toon

arcane, dark, fire, holy, lightning, tech

three.js

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/ray", from: transform, to: target, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/toon.fx.json)

Duration  1.94 s
Phases  anticipation → release → hold → dissipation

## Realistic

fire, lightning

three.js

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/ray", from: transform, to: target, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/realistic.fx.json)

Duration  3.4 s
Phases  anticipation → release → impact → hold → dissipation → linger

## More in this family

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pulse/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
