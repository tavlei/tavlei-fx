# Wisps · Aura | Tavlei FX

Wisps · Aura · Toon · Dark · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/wisps/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/wisps

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

dark, neutral

three.js

```js
const handle = fx.loop('aura/wisps:dark', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("aura/wisps", transform, element: "dark", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wisps/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wisps/toon.fx.json)

Duration  2 s
Phases  loop

## More in this family

- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/flame/index.md)
- [aura/power · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/power/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
