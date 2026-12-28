# Glide · Movement polish | Tavlei FX

Glide · Movement polish · Toon · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/glide/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/glide

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

wind

three.js

```js
const handle = fx.loop('movement/glide:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("movement/glide", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/glide/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/glide/toon.fx.json)

Duration  3.05 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## More in this family

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/double_jump/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/hover/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/jump/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
