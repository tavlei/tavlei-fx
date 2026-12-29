# Cross · Telegraph / AoE indicator | Tavlei FX

Cross · Telegraph / AoE indicator · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/cross/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/cross

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/cross/events.json)

## Toon

neutral

three.js

```js
fx.play('telegraph/cross:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("telegraph/cross", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/cross/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/cross/toon.fx.json)

Duration  2.3 s
Phases  telegraph → impact → dissipation

## More in this family

- [telegraph/arrow · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/arrow/index.md)
- [telegraph/charge_path · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/charge_path/index.md)
- [telegraph/circle · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/circle/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/cone/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
