# Drop pod · Spawn / appear | Tavlei FX

Drop pod · Spawn / appear · Toon / Realistic · Fire · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/drop_pod/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/drop_pod

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/drop_pod/events.json)

## Toon

fire, tech

three.js

```js
fx.play('spawn/drop_pod:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/drop_pod", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/toon.fx.json)

Duration  1.2 s
Phases  anticipation → impact → dissipation

## Realistic

fire

three.js

```js
fx.play('spawn/drop_pod:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/drop_pod", transform.position, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/drop_pod/realistic.fx.json)

Duration  3.3 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/procedural/zone_mine_casing.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_casing.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/beam_in/index.md)
- [spawn/dig_out · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/dig_out/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/dissolve_in/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
