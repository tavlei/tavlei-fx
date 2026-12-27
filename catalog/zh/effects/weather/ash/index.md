# Ash · Weather | Tavlei FX

Ash · Weather · Toon / Realistic · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/ash/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/ash

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/ash/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/ash/toon.fx.json)

时长  5.2 s
阶段  intro → loop → outro

## Realistic

fire

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/ash/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/ash/realistic.fx.json)

时长  5.4 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/weather_ash_flakes_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes_soft.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)

## 同类特效

- [weather/heat_haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/heat_haze/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
