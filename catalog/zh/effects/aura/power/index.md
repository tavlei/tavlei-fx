# Power · Aura | Tavlei FX

Power · Aura · Toon · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/power/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/power

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

arcane, dark, fire, holy, ice, lightning, nature

```js
const handle = fx.loop('aura/power:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/power/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/power/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

## 同类特效

- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/halo/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
