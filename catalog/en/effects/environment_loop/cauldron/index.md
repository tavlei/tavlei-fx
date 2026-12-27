# Cauldron · Environment loop | Tavlei FX

Cauldron · Environment loop · Toon · Poison · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/cauldron/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/cauldron

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

poison, water

```js
const handle = fx.loop('environment_loop/cauldron:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/cauldron/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/cauldron/toon.fx.json)

Duration  4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)

## More in this family

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/brazier/index.md)
- [environment_loop/broken_wire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/broken_wire/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/burning_wreck/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
