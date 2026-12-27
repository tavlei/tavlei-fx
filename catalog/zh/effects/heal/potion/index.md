# Potion · Heal | Tavlei FX

Potion · Heal · Toon · Nature · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/potion/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/potion

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

nature, water

```js
fx.play('heal/potion:nature', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/potion/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/potion/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/burst/index.md)
- [heal/revive · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/revive/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
