# Sonic · Cone / breath | Tavlei FX

Sonic · Cone / breath · Toon · Neutral · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/sonic/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/sonic

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, wind

```js
const handle = fx.loop('cone/sonic:wind', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/sonic/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/sonic/toon.fx.json)

时长  2.75 s
阶段  intro → loop → outro

## 同类特效

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/breath/index.md)
- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/flamethrower/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/gust/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/cone/spray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
