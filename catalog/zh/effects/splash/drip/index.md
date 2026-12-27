# Drip · Liquid splash | Tavlei FX

Drip · Liquid splash · Toon / Realistic · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/drip

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/toon.fx.json)

时长  1.25 s
阶段  anticipation → impact → linger → dissipation

## Realistic

poison, water

```js
fx.play('splash/drip:water', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/drip/realistic.fx.json)

时长  2.97 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/water_splash_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r6_s802.png.provenance.json)

## 同类特效

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/paint/index.md)
- [splash/ripple · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/ripple/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
