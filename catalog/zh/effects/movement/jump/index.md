# Jump · Movement polish | Tavlei FX

Jump · Movement polish · Toon · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/jump/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/jump

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

wind

```js
fx.play('movement/jump:wind', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/jump/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/jump/toon.fx.json)

时长  0.9 s
阶段  anticipation → release → dissipation

## 同类特效

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/glide/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/hover/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
