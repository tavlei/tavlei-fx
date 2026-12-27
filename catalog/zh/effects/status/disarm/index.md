# Disarm · Status effect | Tavlei FX

Disarm · Status effect · Toon · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/disarm/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/disarm

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

physical

```js
const handle = fx.loop('status/disarm:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/disarm/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/disarm/toon.fx.json)

时长  1.6 s
阶段  loop → proc

## 同类特效

- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/berserk/index.md)
- [status/bleed · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/bleed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
