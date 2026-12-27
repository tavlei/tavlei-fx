# Splash · Liquid splash | Tavlei FX

Splash · Liquid splash · Toon / Realistic / Stylized realistic · Blood · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/splash/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  splash/splash

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

blood, poison, water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/toon.fx.json)

时长  1.3 s
阶段  impact → dissipation

## Realistic

water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/realistic.fx.json)

时长  1.8 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/water_splash_s404.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_s404.png.provenance.json)

## Stylized realistic

water

```js
fx.play('splash/splash:water', { at: [0,0,0], style: 'stylized_realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/splash/splash/stylized_realistic.fx.json)

时长  1.5 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/toon_water_splash_s713.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_water_splash_s713.png.provenance.json)

## 同类特效

- [splash/dive · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/dive/index.md)
- [splash/drip · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/drip/index.md)
- [splash/foam_crash · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/foam_crash/index.md)
- [splash/paint · Liquid splash](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/splash/paint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
