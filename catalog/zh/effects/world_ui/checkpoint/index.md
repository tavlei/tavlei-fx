# Checkpoint · In-world UI | Tavlei FX

Checkpoint · In-world UI · Toon · Fire · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/checkpoint/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/checkpoint

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, neutral

```js
fx.play('world_ui/checkpoint:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → dissipation

## 同类特效

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/capture_point/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
