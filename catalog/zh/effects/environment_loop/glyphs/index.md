# Glyphs · Environment loop | Tavlei FX

Glyphs · Environment loop · Toon / Realistic · Fire · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/glyphs/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/glyphs

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/environment_loop/glyphs/events.json)

## Toon

fire, ice

three.js

```js
const handle = fx.loop('environment_loop/glyphs:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/glyphs", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/toon.fx.json)

时长  8 s
阶段  loop

### 素材来源

- [textures/toon/rune_jera_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_out.png.provenance.json)
- [textures/toon/rune_jera_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_body.png.provenance.json)
- [textures/toon/rune_jera_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_core.png.provenance.json)
- [textures/toon/rune_dagaz_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_out.png.provenance.json)
- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_out.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/toon/rune_thurs_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_out.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)
- [textures/toon/rune_thurs_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_core.png.provenance.json)

## Realistic

fire, ice, neutral

three.js

```js
const handle = fx.loop('environment_loop/glyphs:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("environment_loop/glyphs", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/environment_loop/glyphs/realistic.fx.json)

时长  8 s
阶段  loop

### 素材来源

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/toon/rune_jera_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_body.png.provenance.json)
- [textures/toon/rune_jera_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_core.png.provenance.json)
- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_body.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)

## 同类特效

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/environment_loop/candle/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
