# Time fracture · Nova / shockwave ring | Tavlei FX

Time fracture · Nova / shockwave ring · Toon · Arcane · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/time_fracture/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/time_fracture

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/time_fracture/events.json)

## Toon

arcane

three.js

```js
fx.play('nova/time_fracture:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/time_fracture", transform.position, element: "arcane", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/time_fracture/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/time_fracture/toon.fx.json)

Duration  1.88 s
Phases  anticipation → impact → hold

### Asset provenance

- [textures/toon/dial.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/dial.png.provenance.json)

## More in this family

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
