# Spiral · Beam / laser | Tavlei FX

Spiral · Beam / laser · Toon · Arcane · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/spiral/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/spiral

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, water

```js
fx.play('beam/spiral:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/spiral/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/spiral/toon.fx.json)

时长  1.9 s
阶段  anticipation → release → hold → dissipation

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## 同类特效

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/ray/index.md)
- [beam/tether · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/tether/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
