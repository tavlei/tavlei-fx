# Critical · Impact / hit | Tavlei FX

Critical · Impact / hit · Toon / Realistic · Neutral · three.js WebGL 预览

[打开交互预览](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/critical/) · [安装指南](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/critical

先配置 fx，再每帧调用一次 fx.update(dt)，时间单位为秒。状态特效的 target 是 THREE.Object3D。

Unity 6 URP 预览版。在 MonoBehaviour 中引入 Tavlei.Fx。target 的类型是 Transform。浏览器使用 three.js 渲染。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[游戏事件 · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/critical/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "toon");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/toon.fx.json)

时长  0.6 s
阶段  impact → dissipation

## Realistic

neutral

three.js

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/critical", transform.position, element: "neutral", style: "realistic");
```

[源代码](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.ts) · [FXIR 文件](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/critical/realistic.fx.json)

时长  1.5 s
阶段  impact → hold → linger → dissipation

### 素材来源

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)

## 同类特效

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/blunt/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/flash/index.md)
- [impact/resist · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/resist/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/zh/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
