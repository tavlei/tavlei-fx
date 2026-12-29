# Heal · Beam / laser | Tavlei FX

Heal · Beam / laser · Toon · Nature · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/heal

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/events.json)

## Toon

nature, water

three.js

```js
fx.play('beam/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/heal", from: transform, to: target, element: "nature", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/heal/toon.fx.json)

Duration  3.28 s
Phases  anticipation → release → impact → hold → linger → dissipation

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## More in this family

- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/drain/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/laser/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
