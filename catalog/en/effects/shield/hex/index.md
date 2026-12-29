# Hex · Shield / barrier | Tavlei FX

Hex · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/hex

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/hex:tech', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/hex", transform, element: "tech", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro → proc

## More in this family

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/index.md)
- [shield/hit_ripple · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hit_ripple/index.md)
- [shield/recharge · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/recharge/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
