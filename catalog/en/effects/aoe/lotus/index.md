# Lotus · Area burst at a point | Tavlei FX

Lotus · Area burst at a point · Toon · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/lotus/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/lotus

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/lotus/events.json)

## Toon

nature

three.js

```js
fx.play('aoe/lotus:nature', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/lotus", transform.position, element: "nature", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/lotus/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/lotus/toon.fx.json)

Duration  1.8 s
Phases  anticipation → impact → hold

### Asset provenance

- [textures/toon/lotus.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/lotus.png.provenance.json)

## More in this family

- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/bramble/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
