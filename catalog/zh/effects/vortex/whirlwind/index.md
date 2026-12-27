# Whirlwind · Vortex / tornado | Tavlei FX

Whirlwind · Vortex / tornado · Toon / Realistic · Fire · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlwind/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlwind

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, wind

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlwind/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlwind/toon.fx.json)

时长  2.8 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Realistic

fire, wind

```js
const handle = fx.loop('vortex/whirlwind:wind', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlwind/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/whirlwind/realistic.fx.json)

时长  3.75 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_down.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_up.png.provenance.json)

## 同类特效

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/tornado/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/fire_whirl/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
