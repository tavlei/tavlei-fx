# Whirlpool · Vortex / tornado | Tavlei FX

Whirlpool · Vortex / tornado · Realistic / Toon · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlpool

Use a configured fx instance and update it once per frame in seconds. For status effects, target is a THREE.Object3D.

Unity 6 URP preview. Import Tavlei.Fx in a MonoBehaviour. Use a Transform for target. The browser renders three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Gameplay event · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/events.json)

## Realistic

water

three.js

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlpool", transform, element: "water", style: "realistic");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/realistic.fx.json)

Duration  3.7 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/swirl_surface_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_water.png.provenance.json)
- [textures/procedural/swirl_funnel_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_water.png.provenance.json)
- [textures/procedural/swirl_funnel_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_foam.png.provenance.json)
- [textures/procedural/swirl_surface_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_foam.png.provenance.json)
- [textures/procedural/swirl_rim_spray.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_rim_spray.png.provenance.json)

## Toon

water

three.js

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlpool", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[Source](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/toon.fx.json)

Duration  3 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## More in this family

- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/black_hole/index.md)
- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
