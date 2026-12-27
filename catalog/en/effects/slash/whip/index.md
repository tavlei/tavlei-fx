# Whip · Slash / melee swing | Tavlei FX

Whip · Slash / melee swing · Toon / Realistic · Fire · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/whip/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  slash/whip

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, physical

```js
fx.play('slash/whip:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/toon.fx.json)

Duration  0.9 s
Phases  anticipation → impact → dissipation

## Realistic

fire, physical

```js
fx.play('slash/whip:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/slash/whip/realistic.fx.json)

Duration  1.3 s
Phases  anticipation → impact → dissipation

### Asset provenance

- [textures/procedural/whip_both.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_both.png.provenance.json)
- [textures/procedural/whip_handle.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_handle.png.provenance.json)
- [textures/procedural/whip_tip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whip_tip.png.provenance.json)
- [textures/procedural/contact_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/contact_burst.png.provenance.json)

## More in this family

- [slash/arc · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/arc/index.md)
- [slash/claw · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/claw/index.md)
- [slash/cleave · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/cleave/index.md)
- [slash/combo · Slash / melee swing](https://tavlei.github.io/tavlei-fx/catalog/en/effects/slash/combo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
