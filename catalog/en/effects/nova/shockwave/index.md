# Shockwave · Nova / shockwave ring | Tavlei FX

Shockwave · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/shockwave

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning

three.js

```js
fx.play('nova/shockwave:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "fire", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/toon.fx.json)

Duration  1.3 s
Phases  anticipation → impact → hold → dissipation

## Realistic

lightning

three.js

```js
fx.play('nova/shockwave:lightning', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shockwave", transform.position, element: "lightning", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shockwave/realistic.fx.json)

Duration  1.4 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/electric_arc_a_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_a_s704.png.provenance.json)

## More in this family

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/ring/index.md)
- [nova/solar_flare · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/solar_flare/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
