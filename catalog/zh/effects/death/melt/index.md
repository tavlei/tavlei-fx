# Melt · Death / disintegrate | Tavlei FX

Melt · Death / disintegrate · Toon / Realistic · Fire · Poison · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/melt/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/melt

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/melt/events.json)

## Toon

fire, poison

three.js

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/melt", transform.position, element: "fire", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/toon.fx.json)

时长  1.6 s
阶段  anticipation → impact → linger → dissipation

## Realistic

fire, poison

three.js

```js
fx.play('death/melt:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/melt", transform.position, element: "fire", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/melt/realistic.fx.json)

时长  3.6 s
阶段  anticipation → impact → linger → dissipation

### 素材来源

- [textures/procedural/zone_puddle_pool.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_puddle_pool.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/zone_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_bubble.png.provenance.json)

## 同类特效

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/burn_away/index.md)
- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/disintegrate/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/death/dissolve_out/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
