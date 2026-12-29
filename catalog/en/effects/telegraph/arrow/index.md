# Arrow · Telegraph / AoE indicator | Tavlei FX

Arrow · Telegraph / AoE indicator · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/arrow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/arrow

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/arrow/events.json)

## Toon

neutral

three.js

```js
fx.play('telegraph/arrow:neutral', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("telegraph/arrow", from: transform, to: target, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/arrow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/arrow/toon.fx.json)

Duration  2.35 s
Phases  telegraph → impact → dissipation

## More in this family

- [telegraph/charge_path · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/charge_path/index.md)
- [telegraph/circle · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/circle/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/cone/index.md)
- [telegraph/cross · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/cross/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
