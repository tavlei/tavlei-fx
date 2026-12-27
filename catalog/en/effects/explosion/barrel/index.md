# Barrel · Explosion | Tavlei FX

Barrel · Explosion · Toon / Realistic · Fire · Three.js WebGL preview

[Open interactive preview](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/barrel/) · [Setup guide](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/barrel

Use this call with a configured fx instance. Advance fx.update(dt) once per frame in seconds.

## Toon

fire

```js
fx.play('explosion/barrel:fire', { at: [0,0,0], style: 'toon' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/barrel/toon.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/barrel/toon.fx.json)

Duration  2.1 s
Phases  anticipation → impact → hold → linger → dissipation

## Realistic

fire

```js
fx.play('explosion/barrel:fire', { at: [0,0,0], style: 'realistic' })
```

[Source](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/barrel/realistic.fx.ts) · [Original FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/barrel/realistic.fx.json)

Duration  3.6 s
Phases  anticipation → impact → hold → linger → dissipation

### Asset provenance

- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)
- [textures/flipbooks/k6lite/fire_explosion_s13.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_explosion_s13.png.provenance.json)

## More in this family

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/airburst/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/cluster/index.md)
- [explosion/delayed · Explosion](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/delayed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
