# Poison · Status effect | Tavlei FX

Poison · Status effect · Toon / Realistic · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/poison

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## Realistic

poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)

## More in this family

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/plague/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
