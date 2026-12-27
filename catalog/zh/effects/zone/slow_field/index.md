# Slow field · Zone / ground hazard | Tavlei FX

Slow field · Zone / ground hazard · Toon · Ice · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/slow_field/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/slow_field

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

ice, wind

```js
const handle = fx.loop('zone/slow_field:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/slow_field/toon.fx.json)

时长  2.8500000000000005 s
阶段  intro → loop → outro

## 同类特效

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/trap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
