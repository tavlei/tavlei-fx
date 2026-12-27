# Iaido · Slash / melee swing | Tavlei FX

Iaido · Slash / melee swing · Toon / Realistic · Lightning · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/iaido/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/iaido

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

lightning, physical

```js
fx.play('slash/iaido:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/iaido/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/iaido/toon.fx.json)

Duration  0.9 s
Phases  anticipation → impact → dissipation

## Realistic

lightning, physical

```js
fx.play('slash/iaido:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/iaido/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/iaido/realistic.fx.json)

Duration  1.5 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)
- [textures/procedural/storm_bolt_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt_rim.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/chop · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/chop/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
