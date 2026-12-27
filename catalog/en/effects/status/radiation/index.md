# Radiation · Status effect | Tavlei FX

Radiation · Status effect · Toon · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/radiation

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

poison

```js
const handle = fx.loop('status/radiation:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/radiation/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/radiation/toon.fx.json)

Duration  2.45 s
Phases  loop → outro → proc

## More in this family

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
