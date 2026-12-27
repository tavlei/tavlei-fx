# Combo · Slash / melee swing | Tavlei FX

Combo · Slash / melee swing · Toon / Realistic · Dark · Fire · Holy · Ice · Lightning · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/combo/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/combo

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

dark, fire, holy, ice, lightning, neutral, physical

```js
fx.play('slash/combo:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/combo/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/combo/toon.fx.json)

Duration  0.95 s
Phases  anticipation → impact → dissipation

## Realistic

fire, ice, lightning, physical

```js
fx.play('slash/combo:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/combo/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/combo/realistic.fx.json)

Duration  1.6 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/ice_shatter_s51.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ice_shatter_s51.png.provenance.json)

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
