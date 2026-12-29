# Paint · Liquid splash | Tavlei FX

Paint · Liquid splash · Toon · Neutral · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/paint/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/paint

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/paint/events.json)

## Toon

neutral, water

three.js

```js
fx.play('splash/paint:water', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("splash/paint", transform.position, element: "water", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/paint/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/splash/paint/toon.fx.json)

Duration  1.4 s
Phases  anticipation → impact → linger → dissipation

## More in this family

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/foam_crash/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/en/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
