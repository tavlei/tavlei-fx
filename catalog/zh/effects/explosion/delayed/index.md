# Delayed · Explosion | Tavlei FX

Delayed · Explosion · Toon / Realistic · Fire · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/delayed/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/delayed

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, lightning

```js
fx.play('explosion/delayed:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/delayed/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/delayed/toon.fx.json)

时长  2.4 s
阶段  telegraph → impact → hold → linger → dissipation

## Realistic

fire, lightning

```js
fx.play('explosion/delayed:fire', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/delayed/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/delayed/realistic.fx.json)

时长  5 s
阶段  telegraph → impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)
- [textures/flipbooks/k6lite/lightning_impact_s62.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/lightning_impact_s62.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
