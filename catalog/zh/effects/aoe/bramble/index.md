# Bramble · Area burst at a point | Tavlei FX

Bramble · Area burst at a point · Toon · Nature · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/bramble/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/bramble

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

nature, poison

```js
fx.play('aoe/bramble:nature', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/bramble/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/bramble/toon.fx.json)

时长  1.75 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/spike_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band.png.provenance.json)
- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 同类特效

- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/eruption/index.md)
- [aoe/lotus · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/lotus/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
