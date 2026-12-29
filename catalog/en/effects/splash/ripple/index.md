# Ripple · Liquid splash | Tavlei FX

Ripple · Liquid splash · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/ripple/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/ripple

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/ripple/events.json)

## Toon

neutral, water

three.js

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/ripple", transform.position, element: "water", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/ripple/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/ripple/toon.fx.json)

Duration  1.32 s
Phases  anticipation → impact → linger → dissipation

## Realistic

water

three.js

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/ripple", transform.position, element: "water", style: "realistic");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/ripple/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/ripple/realistic.fx.json)

Duration  2.2 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/ring_ripple_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ripple_r5_s702.png.provenance.json)

## More in this family

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
