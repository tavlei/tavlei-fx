# Whirlwind · Vortex / tornado | Tavlei FX

Whirlwind · Vortex / tornado · Toon / Realistic · Fire · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlwind

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/events.json)

## Toon

fire, wind

three.js

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlwind", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/toon.fx.json)

Duration  2.8 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Realistic

fire, wind

three.js

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlwind", transform, element: "wind", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlwind/realistic.fx.json)

Duration  3.75 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_down.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_up.png.provenance.json)

## More in this family

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
