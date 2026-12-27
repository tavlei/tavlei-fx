# Chop · Slash / melee swing | Tavlei FX

Chop · Slash / melee swing · Toon / Realistic · Earth · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/chop/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/chop

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

earth, physical

```js
fx.play('slash/chop:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/chop/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/chop/toon.fx.json)

Duration  0.8 s
Phases  anticipation → impact → dissipation

## Realistic

earth, physical

```js
fx.play('slash/chop:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/chop/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/chop/realistic.fx.json)

Duration  1.6 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/slash_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_band.png.provenance.json)
- [textures/procedural/slash_taper_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_taper_body.png.provenance.json)
- [textures/procedural/slash_taper.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/slash_taper.png.provenance.json)
- [textures/procedural/lash_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/lash_band.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
