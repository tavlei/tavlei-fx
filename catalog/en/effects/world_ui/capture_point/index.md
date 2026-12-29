# Capture point · In-world UI | Tavlei FX

Capture point · In-world UI · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/capture_point/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/capture_point

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/capture_point/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('world_ui/capture_point:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("world_ui/capture_point", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/capture_point/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/capture_point/toon.fx.json)

Duration  2.4 s
Phases  loop

## More in this family

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/alert/index.md)
- [world_ui/checkpoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/checkpoint/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
