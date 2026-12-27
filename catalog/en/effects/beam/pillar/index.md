# Pillar · Beam / laser | Tavlei FX

Pillar · Beam / laser · Toon / Realistic · Fire · Holy · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/pillar/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/pillar

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

holy, neutral

```js
fx.play('beam/pillar:holy', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/pillar/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/pillar/toon.fx.json)

Duration  2 s
Phases  anticipation → impact → hold → dissipation

### Asset provenance

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## Realistic

fire

```js
fx.play('beam/pillar:fire', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/pillar/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/pillar/realistic.fx.json)

Duration  4.4 s
Phases  anticipation → release → hold → dissipation → linger

## More in this family

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/drain/index.md)
- [beam/heal · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
