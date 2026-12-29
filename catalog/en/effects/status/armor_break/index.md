# Armor break · Status effect | Tavlei FX

Armor break · Status effect · Toon · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/armor_break

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/events.json)

## Toon

physical

three.js

```js
const handle = fx.status(target, 'status/armor_break:physical', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/armor_break", seconds: 3f, element: "physical", style: "toon");
// On teardown, call handle.Remove();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/armor_break/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/armor_break/toon.fx.json)

Duration  1.6 s
Phases  loop → proc

## More in this family

- [status/disarm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/disarm/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)
- [status/bleed · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/bleed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
