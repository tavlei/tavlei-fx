# Caltrops · Zone / ground hazard | Tavlei FX

Caltrops · Zone / ground hazard · Toon · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/caltrops/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/caltrops

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/caltrops/events.json)

## Toon

physical

three.js

```js
const handle = fx.loop('zone/caltrops:physical', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/caltrops", transform, element: "physical", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.json)

Duration  2.7 s
Phases  intro → loop → outro

## More in this family

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/sanctuary/index.md)
- [zone/slow_field · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/slow_field/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
