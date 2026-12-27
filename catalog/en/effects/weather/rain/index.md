# Rain · Weather | Tavlei FX

Rain · Weather · Toon / Realistic · Water · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/rain/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/rain

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, water

```js
const handle = fx.loop('weather/rain:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/toon.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

## Realistic

water

```js
const handle = fx.loop('weather/rain:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

## More in this family

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
