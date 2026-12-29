# Cooldown ring · In-world UI | Tavlei FX

Cooldown ring · In-world UI · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/cooldown_ring/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/cooldown_ring

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/cooldown_ring/events.json)

## Toon

neutral

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('world_ui/cooldown_ring:neutral', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("world_ui/cooldown_ring", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/cooldown_ring/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/cooldown_ring/toon.fx.json)

Duration  2.4 s
Phases  loop

## More in this family

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/capture_point/index.md)
- [world_ui/checkpoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/checkpoint/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
