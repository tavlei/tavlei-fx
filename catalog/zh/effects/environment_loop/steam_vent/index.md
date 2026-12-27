# Steam vent · Environment loop | Tavlei FX

Steam vent · Environment loop · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/steam_vent/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/steam_vent

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

water

```js
const handle = fx.loop('environment_loop/steam_vent:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/steam_vent/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/steam_vent/toon.fx.json)

时长  4.3 s
阶段  intro → loop → outro

## Realistic

water

```js
const handle = fx.loop('environment_loop/steam_vent:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/steam_vent/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/steam_vent/realistic.fx.json)

时长  5.2 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/smoke_puff_r6_s802.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_r6_s802.png.provenance.json)

## 同类特效

- [environment_loop/cauldron · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/cauldron/index.md)
- [environment_loop/fountain · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/fountain/index.md)
- [environment_loop/geyser · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/geyser/index.md)
- [environment_loop/waterfall · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/waterfall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
