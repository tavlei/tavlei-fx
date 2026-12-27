# Totem · Summon | Tavlei FX

Totem · Summon · Toon · Arcane · Dark · Holy · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/totem/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/totem

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, holy, nature

```js
fx.play('summon/totem:arcane', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.json)

时长  2 s
阶段  anticipation → impact → hold → dissipation

## 同类特效

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/rise/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
