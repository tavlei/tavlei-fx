# Rain · Weather | Tavlei FX

Rain · Weather · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/rain/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/rain

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral, water

```js
const handle = fx.loop('weather/rain:water', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/toon.fx.json)

时长  5.2 s
阶段  intro → loop → outro

## Realistic

water

```js
const handle = fx.loop('weather/rain:water', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/rain/realistic.fx.json)

时长  5.2 s
阶段  intro → loop → outro

## 同类特效

- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
