# Invisible · Status effect | Tavlei FX

Invisible · Status effect · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/invisible/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/invisible

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral

```js
const handle = fx.loop('status/invisible:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invisible/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invisible/toon.fx.json)

时长  2.4 s
阶段  loop → outro → proc

## 同类特效

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/airborne/index.md)
- [status/empower · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/empower/index.md)
- [status/focus · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/focus/index.md)
- [status/marked · Status effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/status/marked/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
