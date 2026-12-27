# Corrode · Status effect | Tavlei FX

Corrode · Status effect · Toon · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/corrode/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/corrode

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

poison

```js
const handle = fx.loop('status/corrode:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/corrode/toon.fx.json)

时长  2.0500000000000003 s
阶段  loop → outro → proc

## 同类特效

- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/poison/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
