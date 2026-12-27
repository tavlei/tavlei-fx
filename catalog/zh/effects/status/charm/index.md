# Charm · Status effect | Tavlei FX

Charm · Status effect · Toon · Arcane · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/charm/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/charm

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane

```js
const handle = fx.loop('status/charm:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/charm/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/charm/toon.fx.json)

时长  2.4 s
阶段  loop → outro → proc

## 同类特效

- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/shrink/index.md)
- [status/silence · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/silence/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
