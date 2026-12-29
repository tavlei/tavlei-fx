# Seal · Magic circle / rune | Tavlei FX

Seal · Magic circle / rune · Toon / Realistic · Fire · Ice · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/seal/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/seal

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/seal/events.json)

## Toon

fire, ice

three.js

```js
fx.play('magic_circle/seal:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/seal", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/seal/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/seal/toon.fx.json)

时长  2 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/toon/rune_dagaz_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_out.png.provenance.json)
- [textures/toon/rune_jera_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_out.png.provenance.json)
- [textures/toon/rune_thurs_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_out.png.provenance.json)
- [textures/toon/rune_dagaz_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_body.png.provenance.json)
- [textures/toon/rune_jera_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_jera_body.png.provenance.json)
- [textures/toon/rune_thurs_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_thurs_body.png.provenance.json)

## Realistic

fire, ice

three.js

```js
fx.play('magic_circle/seal:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/seal", transform.position, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/seal/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/seal/realistic.fx.json)

时长  3.4 s
阶段  anticipation → impact → hold → dissipation

### 素材来源

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/toon/rune_dagaz_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_out.png.provenance.json)
- [textures/toon/rune_othala_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_out.png.provenance.json)
- [textures/toon/rune_dagaz_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_dagaz_core.png.provenance.json)
- [textures/toon/rune_othala_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/rune_othala_core.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 同类特效

- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/ritual/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/sigil/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/vertical/index.md)
- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/magic_circle/ground/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
