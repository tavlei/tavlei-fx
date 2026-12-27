# Whirlpool · Vortex / tornado | Tavlei FX

Whirlpool · Vortex / tornado · Realistic / Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlpool/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlpool

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Realistic

water

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/realistic.fx.json)

时长  3.7 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/swirl_surface_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_water.png.provenance.json)
- [textures/procedural/swirl_funnel_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_water.png.provenance.json)
- [textures/procedural/swirl_funnel_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_foam.png.provenance.json)
- [textures/procedural/swirl_surface_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_foam.png.provenance.json)
- [textures/procedural/swirl_rim_spray.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_rim_spray.png.provenance.json)

## Toon

water

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlpool/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## 同类特效

- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/black_hole/index.md)
- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/tornado/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
