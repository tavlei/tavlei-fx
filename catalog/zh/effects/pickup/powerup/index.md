# Powerup · Pickup / collectible | Tavlei FX

Powerup · Pickup / collectible · Toon · Lightning · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/powerup/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/powerup

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

lightning, neutral

```js
const handle = fx.loop('pickup/powerup:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/powerup/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/powerup/toon.fx.json)

时长  2.4 s
阶段  loop → proc

## 同类特效

- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/chest_open/index.md)
- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/collect_burst/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
