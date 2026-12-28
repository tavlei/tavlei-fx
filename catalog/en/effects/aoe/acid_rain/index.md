# Acid rain · Area burst at a point | Tavlei FX

Acid rain · Area burst at a point · Toon · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/acid_rain/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/acid_rain

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

poison

three.js

```js
fx.play('aoe/acid_rain:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/acid_rain", transform.position, element: "poison", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/acid_rain/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/acid_rain/toon.fx.json)

Duration  2.5 s
Phases  anticipation → impact → hold → linger → dissipation

## More in this family

- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/bramble/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
