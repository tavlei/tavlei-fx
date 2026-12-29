# Quicksand · Area burst at a point | Tavlei FX

Quicksand · Area burst at a point · Toon · Earth · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/quicksand/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/quicksand

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/quicksand/events.json)

## Toon

earth

three.js

```js
fx.play('aoe/quicksand:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/quicksand", transform.position, element: "earth", style: "toon");
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/quicksand/toon.fx.json)

Duration  2.3 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)

## More in this family

- [aoe/blizzard · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/blizzard/index.md)
- [aoe/acid_rain · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/acid_rain/index.md)
- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/bramble/index.md)
- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/cage/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
