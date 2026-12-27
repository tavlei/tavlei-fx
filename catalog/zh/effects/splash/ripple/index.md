# Ripple · Liquid splash | Tavlei FX

Ripple · Liquid splash · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/ripple/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/ripple

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, water

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/toon.fx.json)

时长  1.32 s
阶段  anticipation → impact → linger → dissipation

## Realistic

water

```js
fx.play('splash/ripple:water', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/ripple/realistic.fx.json)

时长  2.2 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/ring_ripple_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ripple_r5_s702.png.provenance.json)

## 同类特效

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
