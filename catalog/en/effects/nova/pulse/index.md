# Pulse · Nova / shockwave ring | Tavlei FX

Pulse · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/pulse

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning

three.js

```js
fx.play('nova/pulse:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/pulse", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/pulse/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/pulse/toon.fx.json)

Duration  1.1 s
Phases  anticipation → impact → hold → dissipation

## Realistic

ice

three.js

```js
fx.play('nova/pulse:ice', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/pulse", transform.position, element: "ice", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/pulse/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/pulse/realistic.fx.json)

Duration  2.2 s
Phases  impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/frost_bloom_s502.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/frost_bloom_s502.png.provenance.json)

## More in this family

- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/index.md)
- [nova/solar_flare · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/solar_flare/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
