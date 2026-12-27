# Bubble · Shield / barrier | Tavlei FX

Bubble · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/bubble/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/bubble

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, fire, holy, ice, lightning, nature, tech

```js
const handle = fx.loop('shield/bubble:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/bubble/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/bubble/toon.fx.json)

时长  3 s
阶段  intro → loop → outro → proc

## 同类特效

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/dome/index.md)
- [shield/absorb · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/absorb/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/break/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
