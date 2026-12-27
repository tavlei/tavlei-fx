# Caltrops · Zone / ground hazard | Tavlei FX

Caltrops · Zone / ground hazard · Toon · Physical · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/caltrops/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/caltrops

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

physical

```js
const handle = fx.loop('zone/caltrops:physical', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/caltrops/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/caltrops/toon.fx.json)

时长  2.7 s
阶段  intro → loop → outro

## 同类特效

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/sanctuary/index.md)
- [zone/slow_field · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/slow_field/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
