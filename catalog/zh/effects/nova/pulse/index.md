# Pulse · Nova / shockwave ring | Tavlei FX

Pulse · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/pulse/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/pulse

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, fire, holy, ice, lightning

```js
fx.play('nova/pulse:fire', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/pulse/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/pulse/toon.fx.json)

时长  1.1 s
阶段  anticipation → impact → hold → dissipation

## Realistic

ice

```js
fx.play('nova/pulse:ice', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/pulse/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/pulse/realistic.fx.json)

时长  2.2 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/flipbooks/k6lite/frost_bloom_s502.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/frost_bloom_s502.png.provenance.json)

## 同类特效

- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/ring/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/shockwave/index.md)
- [nova/solar_flare · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/solar_flare/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
