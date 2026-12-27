# Ping · In-world UI | Tavlei FX

Ping · In-world UI · Toon · Holy · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/ping/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/ping

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

holy, neutral

```js
fx.play('world_ui/ping:holy', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/ping/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/ping/toon.fx.json)

时长  1.1 s
阶段  anticipation → impact → dissipation

## 同类特效

- [world_ui/highlight · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/highlight/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/quest_marker/index.md)
- [world_ui/selection_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/selection_ring/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
