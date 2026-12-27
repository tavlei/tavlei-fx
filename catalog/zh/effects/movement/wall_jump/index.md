# Wall jump · Movement polish | Tavlei FX

Wall jump · Movement polish · Toon · Earth · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/wall_jump/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/wall_jump

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

earth, neutral

```js
fx.play('movement/wall_jump:earth', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/wall_jump/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/wall_jump/toon.fx.json)

时长  0.6 s
阶段  impact → release → dissipation

## 同类特效

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/footstep/index.md)
- [movement/land · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/land/index.md)
- [movement/skid · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/skid/index.md)
- [movement/slide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/slide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
