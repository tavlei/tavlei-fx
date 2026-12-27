# Highlight · In-world UI | Tavlei FX

Highlight · In-world UI · Toon · Holy · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/highlight/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/highlight

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

holy, neutral

```js
const handle = fx.loop('world_ui/highlight:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/highlight/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/highlight/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

## 同类特效

- [world_ui/ping · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/ping/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/quest_marker/index.md)
- [world_ui/selection_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/selection_ring/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
