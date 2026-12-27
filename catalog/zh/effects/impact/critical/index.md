# Critical · Impact / hit | Tavlei FX

Critical · Impact / hit · Toon / Realistic · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/critical/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/critical

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/toon.fx.json)

时长  0.6 s
阶段  impact → dissipation

## Realistic

neutral

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/realistic.fx.json)

时长  1.5 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)

## 同类特效

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/flash/index.md)
- [impact/resist · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/resist/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
