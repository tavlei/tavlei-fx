# Weaken · Status effect | Tavlei FX

Weaken · Status effect · Toon · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/weaken/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/weaken

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral

```js
const handle = fx.loop('status/weaken:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/weaken/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/weaken/toon.fx.json)

Duration  2.4 s
Phases  intro → loop → outro → proc

## More in this family

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/empower · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/empower/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/focus/index.md)
- [status/invisible · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/invisible/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
