# Waterfall · Environment loop | Tavlei FX

Waterfall · Environment loop · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/waterfall/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/waterfall

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

water

```js
const handle = fx.loop('environment_loop/waterfall:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/toon.fx.json)

时长  4.4 s
阶段  intro → loop → outro

### 素材来源

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)

## Realistic

water

```js
const handle = fx.loop('environment_loop/waterfall:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/waterfall/realistic.fx.json)

时长  5.1 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/waterfall_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/waterfall_body.png.provenance.json)
- [textures/procedural/waterfall_ribbon.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/waterfall_ribbon.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)

## 同类特效

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/cauldron/index.md)
- [environment_loop/fountain · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/fountain/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/geyser/index.md)
- [environment_loop/steam_vent · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/steam_vent/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
