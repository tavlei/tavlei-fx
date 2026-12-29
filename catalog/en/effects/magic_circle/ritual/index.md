# Ritual · Magic circle / rune | Tavlei FX

Ritual · Magic circle / rune · Toon / Realistic · Fire · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ritual/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/ritual

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ritual/events.json)

## Toon

fire, nature

three.js

```js
fx.play('magic_circle/ritual:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/ritual", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/toon.fx.json)

Duration  2.1 s
Phases  anticipation → hold → dissipation

## Realistic

fire, nature

three.js

```js
fx.play('magic_circle/ritual:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/ritual", transform.position, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/realistic.fx.json)

Duration  5.6 s
Phases  anticipation → hold → dissipation

### Asset provenance

- [textures/procedural/zone_surface_veins.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_surface_veins.png.provenance.json)
- [textures/flipbooks/k6lite/magic_rune_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_rune_a_s701.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)

## More in this family

- [magic_circle/seal · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/seal/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/sigil/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/vertical/index.md)
- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ground/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
