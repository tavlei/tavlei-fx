# Fog · Weather | Tavlei FX

Fog · Weather · Toon / Realistic · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/fog/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/fog

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.json)

时长  24.5 s
阶段  intro → loop → outro

## Realistic

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.json)

时长  9.5 s
阶段  intro → loop → outro

## 同类特效

- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/haze/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
