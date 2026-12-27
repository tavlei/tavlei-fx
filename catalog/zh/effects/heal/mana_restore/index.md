# Mana restore · Heal | Tavlei FX

Mana restore · Heal · Toon · Arcane · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/mana_restore/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/mana_restore

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, neutral, water

```js
fx.play('heal/mana_restore:arcane', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/mana_restore/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/mana_restore/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/ring/index.md)
- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/burst/index.md)
- [heal/potion · Heal](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/heal/potion/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
