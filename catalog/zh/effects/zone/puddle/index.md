# Puddle · Zone / ground hazard | Tavlei FX

Puddle · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/puddle/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/puddle

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/puddle/events.json)

## Toon

dark, fire, holy, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/puddle:poison', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/puddle", transform, element: "poison", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/toon.fx.json)

时长  2.8 s
阶段  intro → loop → outro

## Realistic

fire, ice, nature, poison, water

three.js

```js
const handle = fx.loop('zone/puddle:water', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/puddle", transform, element: "water", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/puddle/realistic.fx.json)

时长  5.1 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/zone_puddle_sheen.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_sheen.png.provenance.json)
- [textures/procedural/zone_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_bubble.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/flipbooks/k6lite/smoke_column_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_column_r5_s704.png.provenance.json)
- [textures/procedural/zone_mist_wisps.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_mist_wisps.png.provenance.json)

## 同类特效

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/mine/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/trap/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
