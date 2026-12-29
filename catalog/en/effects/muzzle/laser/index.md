# Laser · Muzzle flash | Tavlei FX

Laser · Muzzle flash · Toon / Realistic · Fire · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/laser/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/laser

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/laser/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('muzzle/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/laser", from: transform, to: target, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/toon.fx.json)

Duration  0.42 s
Phases  impact → dissipation

## Realistic

fire, lightning

three.js

```js
fx.play('muzzle/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/laser", from: transform, to: target, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/laser/realistic.fx.json)

Duration  1.15 s
Phases  impact → dissipation

### Asset provenance

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/electric_arc_a_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s704.png.provenance.json)

## More in this family

- [muzzle/cannon · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/cannon/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/magic/index.md)
- [muzzle/musket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/musket/index.md)
- [muzzle/rocket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/rocket/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
