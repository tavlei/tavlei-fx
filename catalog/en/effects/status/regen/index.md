# Regen · Status effect | Tavlei FX

Regen · Status effect · Toon / Realistic · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/regen/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/regen

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.json)

Duration  2.6 s
Phases  loop → outro → proc

## Realistic

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.json)

Duration  5 s
Phases  loop → outro → proc

### Asset provenance

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## More in this family

- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/root/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
