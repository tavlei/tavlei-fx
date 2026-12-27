# Swim · Movement polish | Tavlei FX

Swim · Movement polish · Toon / Realistic · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/swim/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/swim

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'toon' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/toon.fx.json)

时长  1 s
阶段  anticipation → impact → dissipation

## Realistic

water

```js
fx.play('movement/swim:water', { at: [0,0,0], style: 'realistic' })
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/swim/realistic.fx.json)

时长  1.4 s
阶段  anticipation → impact → dissipation

### 素材来源

- [textures/flipbooks/k6lite/water_splash_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/water_splash_r5_s702.png.provenance.json)

## 同类特效

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/footstep/index.md)
- [movement/wading · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/wading/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
