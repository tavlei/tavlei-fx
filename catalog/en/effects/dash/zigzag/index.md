# Zigzag · Dash / blink trail | Tavlei FX

Zigzag · Dash / blink trail · Toon · Lightning · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/zigzag/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/zigzag

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/zigzag/events.json)

## Toon

lightning, wind

three.js

```js
fx.play('dash/zigzag:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/zigzag", from: transform, to: target, element: "lightning", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/zigzag/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/zigzag/toon.fx.json)

Duration  0.85 s
Phases  anticipation → travel → impact → dissipation

## More in this family

- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/leap/index.md)
- [dash/afterimage · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/afterimage/index.md)
- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/air_dash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
