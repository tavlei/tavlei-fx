# Shrapnel · Explosion | Tavlei FX

Shrapnel · Explosion · Toon / Realistic · Physical · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/shrapnel/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/shrapnel

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

physical

```js
fx.play('explosion/shrapnel:physical', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/toon.fx.json)

Duration  1.5 s
Phases  anticipation → impact → hold → linger → dissipation

## Realistic

physical

```js
fx.play('explosion/shrapnel:physical', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/shrapnel/realistic.fx.json)

Duration  3.8 s
Phases  anticipation → impact → hold → linger → dissipation

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## More in this family

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/airburst/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/cluster/index.md)
- [explosion/nuke · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/nuke/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
