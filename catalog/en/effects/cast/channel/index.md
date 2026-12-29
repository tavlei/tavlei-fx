# Channel · Cast / charge-up | Tavlei FX

Channel · Cast / charge-up · Toon / Stylized realistic · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Tech · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/channel/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/channel

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/channel/events.json)

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/channel:arcane', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/channel", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/channel/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/channel/toon.fx.json)

Duration  2.45 s
Phases  intro → loop → outro

## Stylized realistic

tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/channel:tech', target, { style: 'stylized_realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/channel", transform, element: "tech", style: "stylized_realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/channel/stylized_realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/channel/stylized_realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/toon_magic_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_magic_s702.png.provenance.json)

## More in this family

- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/charge/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/hand_flash/index.md)
- [cast/precast · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/precast/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/ground_gather/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
