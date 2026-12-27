# Breath · Cone / breath | Tavlei FX

Breath · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/breath/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/breath

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.json)

Duration  2.75 s
Phases  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.json)

Duration  3.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/flipbooks/k6lite/flame_stream_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/flame_stream_r6_s801.png.provenance.json)

## More in this family

- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
