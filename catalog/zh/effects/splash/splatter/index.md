# Splatter · Liquid splash | Tavlei FX

Splatter · Liquid splash · Toon / Realistic · Blood · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/splatter/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splatter

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

blood, neutral, poison

```js
fx.play('splash/splatter:blood', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/toon.fx.json)

时长  1.4 s
阶段  anticipation → impact → linger → dissipation

## Realistic

poison

```js
fx.play('splash/splatter:poison', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splatter/realistic.fx.json)

时长  2.6 s
阶段  anticipation → impact → linger → dissipation

## 同类特效

- [splash/splash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/splash/index.md)
- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
