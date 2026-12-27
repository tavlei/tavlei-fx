# Light shafts · Environment loop | Tavlei FX

Light shafts · Environment loop · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/light_shafts/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/light_shafts

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral

```js
const handle = fx.loop('environment_loop/light_shafts:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/light_shafts/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/light_shafts/toon.fx.json)

时长  4 s
阶段  loop

### 素材来源

- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)
- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)

## 同类特效

- [environment_loop/chimney_smoke · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/chimney_smoke/index.md)
- [environment_loop/dust_motes · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/dust_motes/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
