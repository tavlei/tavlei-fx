# Candle · Environment loop | Tavlei FX

Candle · Environment loop · Toon / Realistic · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/candle/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/candle

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire

```js
const handle = fx.loop('environment_loop/candle:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/candle/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/candle/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

## Realistic

fire

```js
const handle = fx.loop('environment_loop/candle:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/candle/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/candle/realistic.fx.json)

时长  5.6 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/candle_flame_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/candle_flame_a_s701.png.provenance.json)

## 同类特效

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/embers · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/embers/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
