# Rift · Portal | Tavlei FX

Rift · Portal · Toon · Arcane · Dark · Holy · Tech · Void · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/rift

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/events.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/rift:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/rift", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/rift/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/rift/toon.fx.json)

Duration  3.5 s
Phases  intro → loop → outro

## More in this family

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/ground/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
