# Geyser · Environment loop | Tavlei FX

Geyser · Environment loop · Toon · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/geyser/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/geyser

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

water

```js
const handle = fx.loop('environment_loop/geyser:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/geyser/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/geyser/toon.fx.json)

Duration  4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)

## More in this family

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/cauldron/index.md)
- [environment_loop/fountain · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/fountain/index.md)
- [environment_loop/steam_vent · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/steam_vent/index.md)
- [environment_loop/waterfall · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/waterfall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
