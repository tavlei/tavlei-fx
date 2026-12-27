# Laser · Beam / laser | Tavlei FX

Laser · Beam / laser · Toon / Realistic · Fire · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/laser/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/laser

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, tech

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/toon.fx.json)

时长  1.62 s
阶段  anticipation → release → hold → dissipation

## Realistic

fire

```js
fx.play('beam/laser:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/laser/realistic.fx.json)

时长  3.4 s
阶段  anticipation → release → hold → dissipation → linger

## 同类特效

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/cutting/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/pulse/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
