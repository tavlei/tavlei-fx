# Leaves · Weather | Tavlei FX

Leaves · Weather · Toon / Realistic · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/leaves/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/leaves

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

nature

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/toon.fx.json)

Duration  5.2 s
Phases  intro → loop → outro

### Asset provenance

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Realistic

nature

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/realistic.fx.json)

Duration  5.4 s
Phases  intro → loop → outro

### Asset provenance

- [textures/procedural/far_leaves.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/far_leaves.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)
- [textures/procedural/leaf_tumble_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_b.png.provenance.json)

## More in this family

- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/petals/index.md)
- [weather/spores · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/spores/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
