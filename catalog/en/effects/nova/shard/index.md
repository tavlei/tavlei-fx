# Shard · Nova / shockwave ring | Tavlei FX

Shard · Nova / shockwave ring · Toon · Earth · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shard/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/shard

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shard/events.json)

## Toon

earth, ice

three.js

```js
fx.play('nova/shard:ice', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/shard", transform.position, element: "ice", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shard/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/shard/toon.fx.json)

Duration  1.25 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/frost_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_flake.png.provenance.json)

## More in this family

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
