# Tether · Beam / laser | Tavlei FX

Tether · Beam / laser · Toon / Realistic · Arcane · Dark · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/tether/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/tether

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/tether/events.json)

## Toon

arcane, dark, nature

three.js

```js
fx.play('beam/tether:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/toon.fx.json)

Duration  2.3 s
Phases  anticipation → release → impact → hold → dissipation

## Realistic

nature

three.js

```js
fx.play('beam/tether:nature', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/tether", from: transform, to: target, element: "nature", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/tether/realistic.fx.json)

Duration  3.2 s
Phases  anticipation → release → impact → hold → dissipation → linger

### Asset provenance

- [textures/procedural/tether_leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/tether_leaf.png.provenance.json)

## More in this family

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/index.md)
- [beam/spiral · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/spiral/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
