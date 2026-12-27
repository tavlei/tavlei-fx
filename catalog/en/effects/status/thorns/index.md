# Thorns · Status effect | Tavlei FX

Thorns · Status effect · Toon · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/thorns

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

nature

```js
const handle = fx.loop('status/thorns:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/thorns/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/thorns/toon.fx.json)

Duration  3 s
Phases  loop → outro → proc

## More in this family

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/regen/index.md)
- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/root/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
