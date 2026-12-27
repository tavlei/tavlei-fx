# Invulnerable · Status effect | Tavlei FX

Invulnerable · Status effect · Toon · Holy · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/invulnerable/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/invulnerable

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

holy

```js
const handle = fx.loop('status/invulnerable:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invulnerable/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invulnerable/toon.fx.json)

时长  3 s
阶段  intro → loop → outro → proc

## 同类特效

- [status/bless · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/bless/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
