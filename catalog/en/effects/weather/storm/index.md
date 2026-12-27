# Storm · Weather | Tavlei FX

Storm · Weather · Toon / Realistic · Lightning · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/storm/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/storm

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

lightning

```js
const handle = fx.loop('weather/storm:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/toon.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

## Realistic

lightning

```js
const handle = fx.loop('weather/storm:lightning', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/storm/realistic.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/storm_bolt_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt_rim.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## More in this family

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
