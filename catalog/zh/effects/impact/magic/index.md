# Magic · Impact / hit | Tavlei FX

Magic · Impact / hit · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/magic/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/magic

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, fire, holy, ice, lightning, neutral

```js
fx.play('impact/magic:arcane', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/magic/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/magic/toon.fx.json)

时长  0.65 s
阶段  impact → dissipation

## Realistic

ice

```js
fx.play('impact/magic:ice', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/magic/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/magic/realistic.fx.json)

时长  1.6 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/ice_shard_burst_s502.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ice_shard_burst_s502.png.provenance.json)

## 同类特效

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/block/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
