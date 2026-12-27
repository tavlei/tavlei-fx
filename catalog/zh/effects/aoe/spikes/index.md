# Spikes · Area burst at a point | Tavlei FX

Spikes · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/spikes/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/spikes

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/spikes/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/spikes/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/spike_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band.png.provenance.json)

## Realistic

fire, ice, lightning, nature, poison

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/spikes/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/spikes/realistic.fx.json)

时长  2.6 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/procedural/rock_facets.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_facets.png.provenance.json)
- [textures/procedural/leaf_torn.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_torn.png.provenance.json)

## 同类特效

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/eruption/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/firestorm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
