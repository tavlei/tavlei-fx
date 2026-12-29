# Thorns · Status effect | Tavlei FX

Thorns · Status effect · Toon · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/thorns

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/events.json)

## Toon

nature

three.js

```js
const handle = fx.status(target, 'status/thorns:nature', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/thorns", seconds: 3f, element: "nature", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.json)

Duration  3 s
Phases  loop → outro → proc

## More in this family

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/regen/index.md)
- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/root/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
