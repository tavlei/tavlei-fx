# Whirlpool · Vortex / tornado | Tavlei FX

Whirlpool · Vortex / tornado · Realistic / Toon · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlpool

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Realistic

water

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.json)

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

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.json)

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
