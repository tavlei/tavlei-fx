# Charge · Cast / charge-up | Tavlei FX

Charge · Cast / charge-up · Toon / Realistic · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/charge/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/charge

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/charge/events.json)

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/charge:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/charge", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/charge/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/charge/toon.fx.json)

Duration  2.3 s
Phases  intro → loop → outro

## Realistic

lightning

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/charge:lightning', target, { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/charge", transform, element: "lightning", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/charge/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/charge/realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/plasma_ball_s573.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/plasma_ball_s573.png.provenance.json)

## More in this family

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/channel/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
