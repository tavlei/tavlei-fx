# Waterfall · Environment loop | Tavlei FX

Waterfall · Environment loop · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/waterfall/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/waterfall

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

water

```js
const handle = fx.loop('environment_loop/waterfall:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/toon.fx.json)

Duration  4.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)

## Realistic

water

```js
const handle = fx.loop('environment_loop/waterfall:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/realistic.fx.json)

Duration  5.1 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/waterfall_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/waterfall_body.png.provenance.json)
- [textures/procedural/waterfall_ribbon.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/waterfall_ribbon.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)

## More in this family

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/cauldron/index.md)
- [environment_loop/fountain · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/fountain/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/geyser/index.md)
- [environment_loop/steam_vent · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/steam_vent/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
