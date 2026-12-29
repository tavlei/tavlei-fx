# Resist · Impact / hit | Tavlei FX

Resist · Impact / hit · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/resist/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/resist

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/resist/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/resist:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/resist", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.json)

Duration  0.41 s
Phases  impact → dissipation

## More in this family

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/blunt/index.md)
- [impact/critical · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/critical/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/flash/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
