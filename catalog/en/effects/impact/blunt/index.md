# Blunt · Impact / hit | Tavlei FX

Blunt · Impact / hit · Toon / Realistic · Neutral · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/blunt/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/blunt

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

neutral, physical

```js
fx.play('impact/blunt:physical', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/toon.fx.json)

Duration  0.9 s
Phases  impact → dissipation

## Realistic

neutral, physical

```js
fx.play('impact/blunt:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/blunt/realistic.fx.json)

Duration  1.4 s
Phases  impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)

## More in this family

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/block/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
