# Spores · Weather | Tavlei FX

Spores · Weather · Toon · Nature · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/spores/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/spores

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

nature, neutral, poison

```js
const handle = fx.loop('weather/spores:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/spores/toon.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)
- [textures/toon/orb_halo.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb_halo.png.provenance.json)

## More in this family

- [weather/leaves · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/leaves/index.md)
- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/petals/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
