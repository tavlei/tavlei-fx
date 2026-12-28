# Flashbang · Nova / shockwave ring | Tavlei FX

Flashbang · Nova / shockwave ring · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/flashbang

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

neutral

three.js

```js
fx.play('nova/flashbang:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/flashbang", transform.position, element: "neutral", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/flashbang/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/flashbang/toon.fx.json)

Duration  1.7 s
Phases  anticipation → impact → hold → dissipation

## More in this family

- [nova/sonic · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/sonic/index.md)
- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/ring/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shard/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
