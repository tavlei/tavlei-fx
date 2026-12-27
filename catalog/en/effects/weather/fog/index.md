# Fog · Weather | Tavlei FX

Fog · Weather · Toon / Realistic · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/fog

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.json)

Duration  24.5 s
Phases  intro → loop → outro

## Realistic

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.json)

Duration  9.5 s
Phases  intro → loop → outro

## More in this family

- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
