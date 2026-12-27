# Hover · Movement polish | Tavlei FX

Hover · Movement polish · Toon · Lightning · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/hover/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/hover

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

lightning, wind

```js
const handle = fx.loop('movement/hover:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/hover/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/hover/toon.fx.json)

时长  2.7 s
阶段  intro → loop → outro

## 同类特效

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/double_jump/index.md)
- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/footstep/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/glide/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/jump/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
