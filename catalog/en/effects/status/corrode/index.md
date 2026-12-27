# Corrode · Status effect | Tavlei FX

Corrode · Status effect · Toon · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/corrode

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

poison

```js
const handle = fx.loop('status/corrode:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.json)

Duration  2.0500000000000003 s
Phases  loop → outro → proc

## More in this family

- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
