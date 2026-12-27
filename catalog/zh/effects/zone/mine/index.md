# Mine · Zone / ground hazard | Tavlei FX

Mine · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/mine/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/mine

请先配置 fx 实例。每帧调用一次 fx.update(dt)，时间单位为秒。

## Toon

dark, fire, holy, ice, nature, poison, water

```js
const handle = fx.loop('zone/mine:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/mine/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/mine/toon.fx.json)

时长  2.35 s
阶段  intro → loop → outro

## Realistic

fire, ice, nature, poison, water

```js
const handle = fx.loop('zone/mine:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[源代码](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/mine/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/mine/realistic.fx.json)

时长  4.8 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/zone_mine_scorch.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_scorch.png.provenance.json)
- [textures/procedural/zone_mine_cracks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_cracks.png.provenance.json)
- [textures/procedural/zone_mine_casing.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mine_casing.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## 同类特效

- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/trap/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
