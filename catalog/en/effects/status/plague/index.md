# Plague · Status effect | Tavlei FX

Plague · Status effect · Toon · Poison · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/plague/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/plague

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

poison

```js
const handle = fx.loop('status/plague:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/plague/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/plague/toon.fx.json)

Duration  2.7 s
Phases  loop → outro → proc

## More in this family

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/corrode/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
