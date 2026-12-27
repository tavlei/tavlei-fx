# Armored · Impact / hit | Tavlei FX

Armored · Impact / hit · Toon / Realistic · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/armored/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/armored

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

physical

```js
fx.play('impact/armored:physical', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/armored/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/armored/toon.fx.json)

Duration  0.4 s
Phases  impact → dissipation

### Asset provenance

- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)
- [textures/toon/metal_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/metal_chip.png.provenance.json)

## Realistic

physical

```js
fx.play('impact/armored:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/armored/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/armored/realistic.fx.json)

Duration  2.2 s
Phases  impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/block/index.md)
- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/blunt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
