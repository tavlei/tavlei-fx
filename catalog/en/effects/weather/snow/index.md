# Snow · Weather | Tavlei FX

Snow · Weather · Toon / Realistic · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/snow/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/snow

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.json)

Duration  2.9 s
Phases  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/snow_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake.png.provenance.json)
- [textures/procedural/snow_flake_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake_soft.png.provenance.json)

## More in this family

- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
