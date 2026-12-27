# Ink splat · Screen effect | Tavlei FX

Ink splat · Screen effect · Toon · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/ink_splat/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/ink_splat

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

poison, water

```js
fx.play('screen/ink_splat:poison', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/ink_splat/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/ink_splat/toon.fx.json)

时长  1.5 s
阶段  anticipation → impact → dissipation

## 同类特效

- [screen/poison_haze · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/poison_haze/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
