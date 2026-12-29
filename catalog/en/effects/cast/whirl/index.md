# Whirl · Cast / charge-up | Tavlei FX

Whirl · Cast / charge-up · Toon · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/whirl/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/whirl

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/whirl/events.json)

## Toon

water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/whirl:water', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/whirl", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/whirl/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/whirl/toon.fx.json)

Duration  2.29 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/whirl_wide_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_down.png.provenance.json)
- [textures/procedural/whirl_thin_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_down.png.provenance.json)

## More in this family

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
