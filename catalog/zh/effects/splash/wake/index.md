# Wake · Liquid splash | Tavlei FX

Wake · Liquid splash · Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/wake/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/wake

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

water

```js
fx.play('splash/wake:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/wake/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/wake/toon.fx.json)

时长  2 s
阶段  anticipation → travel → impact → linger → dissipation

## 同类特效

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
