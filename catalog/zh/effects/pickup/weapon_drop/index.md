# Weapon drop · Pickup / collectible | Tavlei FX

Weapon drop · Pickup / collectible · Toon · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/weapon_drop/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/weapon_drop

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

neutral

```js
const handle = fx.loop('pickup/weapon_drop:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/weapon_drop/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/weapon_drop/toon.fx.json)

时长  2.4 s
阶段  loop → proc

## 同类特效

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/collect_burst/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/pickup/key/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
