# Burst · Heal | Tavlei FX

Burst · Heal · Toon / Realistic · Holy · Nature · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/burst/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/burst

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

holy

```js
fx.play('heal/burst:holy', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/toon.fx.json)

Duration  1.8 s
Phases  impact → dissipation

## Realistic

nature

```js
fx.play('heal/burst:nature', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/burst/realistic.fx.json)

Duration  2 s
Phases  anticipation → impact → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## More in this family

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/bloom/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/ring/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/en/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
