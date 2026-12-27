# Root · Status effect | Tavlei FX

Root · Status effect · Toon · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/root/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/root

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

nature

```js
const handle = fx.loop('status/root:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.json)

时长  3.2 s
阶段  intro → loop → outro → proc

## 同类特效

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/regen/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
