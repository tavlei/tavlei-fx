# Bubble · Shield / barrier | Tavlei FX

Bubble · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/bubble

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/bubble/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/bubble:arcane', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/bubble", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/bubble/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/bubble/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro → proc

## More in this family

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/absorb/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/break/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
