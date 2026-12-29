# Tornado · Vortex / tornado | Tavlei FX

Tornado · Vortex / tornado · Toon / Realistic · Fire · Ice · Lightning · Wind · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/tornado/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/tornado

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/vortex/tornado/events.json)

## Toon

fire, ice, lightning, neutral, wind

three.js

```js
const handle = fx.loop('vortex/tornado:wind', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/tornado", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/toon.fx.json)

时长  3.1 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## Realistic

fire, ice, lightning, wind

three.js

```js
const handle = fx.loop('vortex/tornado:wind', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("vortex/tornado", transform, element: "wind", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/vortex/tornado/realistic.fx.json)

时长  4.9 s
阶段  intro → loop → outro

### 素材来源

- [textures/procedural/vortex_dust_streaks.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_dust_streaks.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_up.png.provenance.json)
- [textures/procedural/vortex_tornado_wisps_down.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/vortex_tornado_wisps_down.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## 同类特效

- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlwind/index.md)
- [vortex/black_hole · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/black_hole/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/vortex/fire_whirl/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
