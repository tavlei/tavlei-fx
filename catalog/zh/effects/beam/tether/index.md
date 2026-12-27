# Tether · Beam / laser | Tavlei FX

Tether · Beam / laser · Toon / Realistic · Arcane · Dark · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/tether/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/tether

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, nature

```js
fx.play('beam/tether:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/toon.fx.json)

时长  2.3 s
阶段  anticipation → release → impact → hold → dissipation

## Realistic

nature

```js
fx.play('beam/tether:nature', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/realistic.fx.json)

时长  3.2 s
阶段  anticipation → release → impact → hold → dissipation → linger

### 素材来源

- [textures/procedural/tether_leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/tether_leaf.png.provenance.json)

## 同类特效

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/ray/index.md)
- [beam/spiral · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/spiral/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
