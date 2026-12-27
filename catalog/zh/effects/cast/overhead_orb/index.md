# Overhead orb · Cast / charge-up | Tavlei FX

Overhead orb · Cast / charge-up · Toon · Fire · Lightning · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/overhead_orb/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/overhead_orb

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, lightning, neutral, water

```js
fx.play('cast/overhead_orb:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/overhead_orb/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/overhead_orb/toon.fx.json)

时长  1.6 s
阶段  anticipation → release → dissipation

## 同类特效

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/charge/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cast/hand_flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
