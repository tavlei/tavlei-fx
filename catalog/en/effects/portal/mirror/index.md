# Mirror · Portal | Tavlei FX

Mirror · Portal · Toon · Ice · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/mirror/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/mirror

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/mirror/events.json)

## Toon

ice, water

three.js

```js
const handle = fx.loop('portal/mirror:ice', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/mirror", transform, element: "ice", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/mirror/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/mirror/toon.fx.json)

Duration  3.6 s
Phases  intro → loop → outro

## More in this family

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/ground/index.md)
- [portal/rift · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
