# Signal · Smoke / dust cloud | Tavlei FX

Signal · Smoke / dust cloud · Toon / Realistic · Fire · Neutral · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/signal/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/signal

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire, neutral

```js
fx.play('smoke_cloud/signal:fire', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/signal/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/signal/toon.fx.json)

Duration  3.4 s
Phases  anticipation → impact → hold → dissipation

## Realistic

fire, neutral

```js
fx.play('smoke_cloud/signal:fire', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/signal/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/signal/realistic.fx.json)

Duration  6.6 s
Phases  anticipation → hold → linger → dissipation

### Asset provenance

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## More in this family

- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/column/index.md)
- [smoke_cloud/ring · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/ring/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
