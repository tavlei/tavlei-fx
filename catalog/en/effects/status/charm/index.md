# Charm · Status effect | Tavlei FX

Charm · Status effect · Toon · Arcane · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/charm/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/charm

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

arcane

```js
const handle = fx.loop('status/charm:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/charm/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/charm/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## More in this family

- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/shrink/index.md)
- [status/silence · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/silence/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
