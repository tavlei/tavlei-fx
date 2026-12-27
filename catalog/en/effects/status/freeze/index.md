# Freeze · Status effect | Tavlei FX

Freeze · Status effect · Toon / Realistic · Ice · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/freeze/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/freeze

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.json)

Duration  2.4 s
Phases  loop → outro → proc

## Realistic

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.json)

Duration  5 s
Phases  proc → loop → outro

### Asset provenance

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/procedural/freeze_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/freeze_chip.png.provenance.json)

## More in this family

- [status/chill · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/chill/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
