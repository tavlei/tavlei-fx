# Pulse · Beam / laser | Tavlei FX

Pulse · Beam / laser · Toon · Fire · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pulse/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pulse

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pulse/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('beam/pulse:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/pulse", from: transform, to: target, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pulse/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/pulse/toon.fx.json)

Duration  1.92 s
Phases  anticipation → release → hold → dissipation

## More in this family

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
