# Power core · Environment loop | Tavlei FX

Power core · Environment loop · Toon · Fire · Lightning · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/power_core/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/power_core

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

fire, lightning

```js
const handle = fx.loop('environment_loop/power_core:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/power_core/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/power_core/toon.fx.json)

时长  2.4 s
阶段  loop

### 素材来源

- [textures/toon/bolt_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_out.png.provenance.json)
- [textures/toon/bolt_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_body.png.provenance.json)
- [textures/toon/bolt_b_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_core.png.provenance.json)

## 同类特效

- [environment_loop/broken_wire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/broken_wire/index.md)
- [environment_loop/sparks · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/sparks/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
