# Bleed · Status effect | Tavlei FX

Bleed · Status effect · Toon · Blood · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/bleed/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/bleed

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

blood, neutral

```js
const handle = fx.loop('status/bleed:blood', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/bleed/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/bleed/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## More in this family

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)
- [status/bless · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/bless/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
