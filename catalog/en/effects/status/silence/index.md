# Silence · Status effect | Tavlei FX

Silence · Status effect · Toon · Arcane · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/silence/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/silence

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/silence/events.json)

## Toon

arcane

three.js

```js
const handle = fx.status(target, 'status/silence:arcane', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/silence", seconds: 3f, element: "arcane", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/silence/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/silence/toon.fx.json)

Duration  2.6 s
Phases  intro → loop → outro → proc

## More in this family

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/charm/index.md)
- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/shrink/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
