# Vignette · Screen effect | Tavlei FX

Vignette · Screen effect · Toon · Blood · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/vignette/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/vignette

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

blood, neutral

```js
const handle = fx.loop('screen/vignette:blood', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/vignette/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/vignette/toon.fx.json)

时长  2.97 s
阶段  intro → loop → outro

## 同类特效

- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/flash/index.md)
- [screen/frost_edge · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/frost_edge/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
