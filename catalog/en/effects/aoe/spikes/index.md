# Spikes · Area burst at a point | Tavlei FX

Spikes · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/spikes/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/spikes

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/spikes/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/spikes", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/toon.fx.json)

Duration  1.6 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/spike_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band.png.provenance.json)

## Realistic

fire, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/spikes", transform.position, element: "fire", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/realistic.fx.json)

Duration  2.6 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/procedural/rock_facets.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_facets.png.provenance.json)
- [textures/procedural/leaf_torn.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_torn.png.provenance.json)

## More in this family

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/eruption/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/firestorm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
