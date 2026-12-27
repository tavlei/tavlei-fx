# Campfire · Environment loop | Tavlei FX

Campfire · Environment loop · Stylized realistic / Realistic / Toon · Fire · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/campfire

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Stylized realistic

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'stylized_realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/stylized_realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/stylized_realistic.fx.json)

时长  4.2 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/toon_fire_loop_s71.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_loop_s71.png.provenance.json)

## Realistic

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/realistic.fx.json)

时长  5.26668679479659 s
阶段  intro → loop → outro

### 素材来源

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Toon

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

## 同类特效

- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/candle/index.md)
- [environment_loop/embers · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/embers/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
