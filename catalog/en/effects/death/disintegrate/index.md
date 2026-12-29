# Disintegrate · Death / disintegrate | Tavlei FX

Disintegrate · Death / disintegrate · Toon / Realistic · Fire · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/disintegrate

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.json)

Duration  1.6 s
Phases  impact → linger → dissipation

### Asset provenance

- [textures/toon/shard_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_out.png.provenance.json)
- [textures/toon/shard_a_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_rim.png.provenance.json)
- [textures/toon/shard_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_body.png.provenance.json)
- [textures/toon/shard_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_out.png.provenance.json)
- [textures/toon/shard_b_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_rim.png.provenance.json)
- [textures/toon/shard_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_body.png.provenance.json)
- [textures/toon/shard_c_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_out.png.provenance.json)
- [textures/toon/shard_c_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_rim.png.provenance.json)
- [textures/toon/shard_c_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_body.png.provenance.json)

## Realistic

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.json)

Duration  3.3 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## More in this family

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/burn_away/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/dissolve_out/index.md)
- [death/melt · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/melt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
