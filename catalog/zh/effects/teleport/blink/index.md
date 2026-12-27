# Blink · Teleport in / out | Tavlei FX

Blink · Teleport in / out · Toon · Arcane · Dark · Lightning · Void · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/blink/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/blink

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, lightning, void

```js
fx.play('teleport/blink:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/blink/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/blink/toon.fx.json)

时长  1.3 s
阶段  anticipation → release → impact → dissipation

## 同类特效

- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/recall/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
