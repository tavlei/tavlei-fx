# Whirlpool · Vortex / tornado | Tavlei FX

Whirlpool · Vortex / tornado · Realistic / Toon · Water · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlpool/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/whirlpool

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/whirlpool/events.json)

## Realistic

water

three.js

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlpool", transform, element: "water", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/realistic.fx.json)

时长  3.7 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/swirl_surface_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_water.png.provenance.json)
- [textures/procedural/swirl_funnel_water.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_water.png.provenance.json)
- [textures/procedural/swirl_funnel_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_funnel_foam.png.provenance.json)
- [textures/procedural/swirl_surface_foam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_surface_foam.png.provenance.json)
- [textures/procedural/swirl_rim_spray.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/swirl_rim_spray.png.provenance.json)

## Toon

water

three.js

```js
const handle = fx.loop('vortex/whirlpool:water', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/whirlpool", transform, element: "water", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/whirlpool/toon.fx.json)

时长  3 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## 同类特效

- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/black_hole/index.md)
- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/tornado/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
