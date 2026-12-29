# Steam vent · Environment loop | Tavlei FX

Steam vent · Environment loop · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/steam_vent/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/steam_vent

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/steam_vent/events.json)

## Toon

water

three.js

```js
const handle = fx.loop('environment_loop/steam_vent:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/steam_vent", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/steam_vent/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/steam_vent/toon.fx.json)

Duration  4.3 s
Phases  intro → loop → outro

## Realistic

water

three.js

```js
const handle = fx.loop('environment_loop/steam_vent:water', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/steam_vent", transform, element: "water", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/steam_vent/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/steam_vent/realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)

## More in this family

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/cauldron/index.md)
- [environment_loop/fountain · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/fountain/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/geyser/index.md)
- [environment_loop/waterfall · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/waterfall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
